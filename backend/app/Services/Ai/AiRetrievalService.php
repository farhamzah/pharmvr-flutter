<?php

namespace App\Services\Ai;

use App\Enums\AiProcessingStatus;
use App\Enums\TrustLevel;
use App\Models\AiKnowledgeChunk;
use App\Models\TrainingModule;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Str;

class AiRetrievalService
{
    private array $lastStats = [
        'method' => 'hybrid_keyword',
        'candidate_count' => 0,
        'selected_count' => 0,
        'top_score' => 0,
    ];

    public function __construct(private GeminiService $geminiService)
    {
    }

    /**
     * Retrieve relevant chunks based on a query.
     * Semantic-aware hybrid retrieval: vector similarity + keyword/source metadata + module scope + trust ranking.
     */
    public function retrieveRelevantChunks(string $query, ?TrainingModule $module = null, int $limit = 10): Collection
    {
        $this->lastStats = [
            'method' => 'hybrid_keyword',
            'candidate_count' => 0,
            'semantic_candidate_count' => 0,
            'selected_count' => 0,
            'top_score' => 0,
        ];

        $cleanQuery = $this->normalize($query);
        
        if (empty($cleanQuery)) {
            return new Collection();
        }

        $terms = $this->queryTerms($cleanQuery);
        $phrase = mb_strtolower($cleanQuery);

        $candidateLimit = max($limit * 8, 40);
        $baseQuery = $this->baseChunkQuery($module);
        $keywordCandidates = $this->keywordCandidates(clone $baseQuery, $terms, $cleanQuery, $candidateLimit);
        $semanticCandidates = $this->semanticCandidates(clone $baseQuery, $cleanQuery, max($candidateLimit, 120));
        $semanticById = $semanticCandidates
            ->mapWithKeys(fn (AiKnowledgeChunk $chunk) => [
                $chunk->id => (float) $chunk->getAttribute('semantic_score'),
            ]);

        $candidates = $keywordCandidates
            ->merge($semanticCandidates)
            ->unique('id')
            ->values();

        $ranked = $candidates
            ->map(function (AiKnowledgeChunk $chunk) use ($terms, $phrase, $module, $semanticById) {
                $semanticScore = (float) ($semanticById[$chunk->id] ?? $chunk->getAttribute('semantic_score') ?? 0);
                $score = $this->scoreChunk($chunk, $terms, $phrase, $module, $semanticScore);
                $chunk->setAttribute('retrieval_score', $score);
                $chunk->setAttribute('semantic_score', $semanticScore);

                return $chunk;
            })
            ->filter(fn (AiKnowledgeChunk $chunk) => (float) $chunk->getAttribute('retrieval_score') > 0)
            ->sort(function (AiKnowledgeChunk $a, AiKnowledgeChunk $b) {
                $scoreCompare = (float) $b->getAttribute('retrieval_score') <=> (float) $a->getAttribute('retrieval_score');
                if ($scoreCompare !== 0) {
                    return $scoreCompare;
                }

                $trustCompare = $this->trustRank($b) <=> $this->trustRank($a);
                if ($trustCompare !== 0) {
                    return $trustCompare;
                }

                return $a->id <=> $b->id;
            })
            ->take($limit)
            ->values();

        $this->lastStats = [
            'method' => $semanticCandidates->isNotEmpty() ? 'semantic_hybrid' : 'hybrid_keyword',
            'candidate_count' => $candidates->count(),
            'keyword_candidate_count' => $keywordCandidates->count(),
            'semantic_candidate_count' => $semanticCandidates->count(),
            'selected_count' => $ranked->count(),
            'top_score' => round((float) ($ranked->first()?->getAttribute('retrieval_score') ?? 0), 2),
            'top_semantic_score' => round((float) ($ranked->first()?->getAttribute('semantic_score') ?? 0), 4),
        ];

        return new Collection($ranked->all());
    }

    public function lastStats(): array
    {
        return $this->lastStats;
    }

    private function baseChunkQuery(?TrainingModule $module)
    {
        $query = AiKnowledgeChunk::with('source')
            ->whereHas('source', function ($q) {
                $q->where('is_active', true);
            });

        if ($module) {
            $query->whereHas('source', function ($q) use ($module) {
                $q->where(function ($sub) use ($module) {
                    $sub->where('module_id', $module->id)
                        ->orWhereNull('module_id');
                });
            });
        }

        return $query;
    }

    private function keywordCandidates($queryBuilder, array $terms, string $cleanQuery, int $limit): Collection
    {
        $queryBuilder->where(function ($q) use ($terms, $cleanQuery) {
            if (empty($terms)) {
                $q->where('chunk_text', 'like', "%{$cleanQuery}%");
                return;
            }

            foreach ($terms as $term) {
                $q->orWhere('chunk_text', 'like', "%{$term}%")
                    ->orWhere('section_title', 'like', "%{$term}%")
                    ->orWhereHas('source', function ($sourceQuery) use ($term) {
                        $sourceQuery->where('title', 'like', "%{$term}%")
                            ->orWhere('category', 'like', "%{$term}%")
                            ->orWhere('topic', 'like', "%{$term}%")
                            ->orWhere('description', 'like', "%{$term}%");
                    });
            }
        });

        return $queryBuilder->limit($limit)->get();
    }

    private function semanticCandidates($queryBuilder, string $cleanQuery, int $limit): Collection
    {
        $vectorChunks = $queryBuilder
            ->whereNotNull('embedding_vector')
            ->where('embedding_status', AiProcessingStatus::COMPLETED)
            ->limit($limit)
            ->get();

        if ($vectorChunks->isEmpty()) {
            return new Collection();
        }

        $queryVector = $this->geminiService->generateEmbedding($cleanQuery, 'query');

        if (empty($queryVector)) {
            return new Collection();
        }

        return $vectorChunks
            ->map(function (AiKnowledgeChunk $chunk) use ($queryVector) {
                $chunk->setAttribute('semantic_score', $this->cosineSimilarity($queryVector, $chunk->embedding_vector ?? []));

                return $chunk;
            })
            ->filter(fn (AiKnowledgeChunk $chunk) => (float) $chunk->getAttribute('semantic_score') > 0.15)
            ->sortByDesc(fn (AiKnowledgeChunk $chunk) => (float) $chunk->getAttribute('semantic_score'))
            ->values();
    }

    private function scoreChunk(AiKnowledgeChunk $chunk, array $terms, string $phrase, ?TrainingModule $module, float $semanticScore = 0.0): float
    {
        $source = $chunk->source;
        $chunkText = mb_strtolower((string) $chunk->chunk_text);
        $section = mb_strtolower((string) $chunk->section_title);
        $sourceText = mb_strtolower(trim(implode(' ', [
            $source?->title,
            $source?->category,
            $source?->topic,
            $source?->description,
        ])));

        $score = 0.0;
        $score += max(0, $semanticScore) * 45;

        if ($phrase !== '' && Str::contains($chunkText, $phrase)) {
            $score += 18;
        }

        if ($phrase !== '' && Str::contains($section, $phrase)) {
            $score += 12;
        }

        if ($phrase !== '' && Str::contains($sourceText, $phrase)) {
            $score += 8;
        }

        foreach ($terms as $term) {
            $score += substr_count($chunkText, $term) * 2.2;
            $score += substr_count($section, $term) * 3.5;
            $score += substr_count($sourceText, $term) * 2.8;
        }

        if (!empty($terms) && collect($terms)->every(fn ($term) => Str::contains($chunkText, $term))) {
            $score += 8;
        }

        if ($module && $source?->module_id === $module->id) {
            $score += 6;
        } elseif ($source && $source->module_id === null) {
            $score += 2;
        }

        $score += match ($source?->trust_level?->value ?? (string) $source?->trust_level) {
            TrustLevel::VERIFIED->value => 4,
            TrustLevel::INTERNAL->value => 3,
            TrustLevel::GENERAL->value => 1,
            default => 0,
        };

        if (($chunk->embedding_status?->value ?? (string) $chunk->embedding_status) === 'completed') {
            $score += 1;
        }

        return $score;
    }

    private function cosineSimilarity(array $a, array $b): float
    {
        if (empty($a) || empty($b) || count($a) !== count($b)) {
            return 0.0;
        }

        $dot = 0.0;
        $normA = 0.0;
        $normB = 0.0;

        foreach ($a as $index => $valueA) {
            $valueB = (float) ($b[$index] ?? 0);
            $valueA = (float) $valueA;

            $dot += $valueA * $valueB;
            $normA += $valueA * $valueA;
            $normB += $valueB * $valueB;
        }

        if ($normA <= 0 || $normB <= 0) {
            return 0.0;
        }

        return $dot / (sqrt($normA) * sqrt($normB));
    }

    private function trustRank(AiKnowledgeChunk $chunk): int
    {
        return match ($chunk->source?->trust_level?->value ?? (string) $chunk->source?->trust_level) {
            TrustLevel::VERIFIED->value => 3,
            TrustLevel::INTERNAL->value => 2,
            TrustLevel::GENERAL->value => 1,
            default => 0,
        };
    }

    private function normalize(string $query): string
    {
        return trim(preg_replace('/\s+/', ' ', preg_replace('/[[:punct:]]/', ' ', $query)) ?? '');
    }

    private function queryTerms(string $query): array
    {
        $stopWords = [
            'apa', 'itu', 'yang', 'dan', 'atau', 'untuk', 'dari', 'dalam', 'pada',
            'bagaimana', 'jelaskan', 'tolong', 'dengan', 'adalah', 'the', 'and',
            'for', 'from', 'what', 'how', 'why', 'can', 'you',
        ];

        return collect(explode(' ', mb_strtolower($query)))
            ->map(fn ($word) => trim($word))
            ->filter(fn ($word) => mb_strlen($word) > 2 && !in_array($word, $stopWords, true))
            ->unique()
            ->values()
            ->all();
    }
}
