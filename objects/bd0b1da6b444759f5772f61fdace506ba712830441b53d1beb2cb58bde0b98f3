<?php

namespace App\Console\Commands;

use App\Enums\AiProcessingStatus;
use App\Enums\AiSourceStatus;
use App\Models\AiKnowledgeChunk;
use App\Models\AiKnowledgeSource;
use App\Services\Ai\GeminiService;
use Illuminate\Console\Command;

class AiEmbedKnowledge extends Command
{
    protected $signature = 'ai:embed-knowledge
        {--source= : Limit indexing to one knowledge source ID}
        {--limit=50 : Maximum chunks to process}
        {--force : Rebuild embeddings that are already completed}';

    protected $description = 'Generate Gemini embedding vectors for PharmAI knowledge chunks.';

    public function handle(GeminiService $geminiService): int
    {
        $limit = max(1, (int) $this->option('limit'));
        $sourceId = $this->option('source') !== null ? (int) $this->option('source') : null;
        $force = (bool) $this->option('force');

        $query = AiKnowledgeChunk::with('source')
            ->when($sourceId, fn ($q) => $q->where('source_id', $sourceId))
            ->when(!$force, function ($q) {
                $q->where(function ($sub) {
                    $sub->whereNull('embedding_vector')
                        ->orWhere('embedding_status', '!=', AiProcessingStatus::COMPLETED->value);
                });
            })
            ->orderBy('source_id')
            ->orderBy('chunk_index')
            ->limit($limit);

        $chunks = $query->get();

        if ($chunks->isEmpty()) {
            $this->info('No chunks need embedding.');
            return self::SUCCESS;
        }

        $this->info("Embedding {$chunks->count()} knowledge chunks using {$geminiService->embeddingModel()}...");

        $success = 0;
        $failed = 0;
        $sourceIds = $chunks->pluck('source_id')->unique()->values();

        AiKnowledgeSource::whereIn('id', $sourceIds)->update([
            'indexing_status' => AiProcessingStatus::PROCESSING->value,
        ]);

        foreach ($chunks as $chunk) {
            /** @var AiKnowledgeChunk $chunk */
            $title = trim(implode(' - ', array_filter([
                $chunk->source?->title,
                $chunk->section_title,
            ])));

            $vector = $geminiService->generateEmbedding($chunk->chunk_text, 'document', $title);

            if (empty($vector)) {
                $chunk->update(['embedding_status' => AiProcessingStatus::FAILED]);
                $failed++;
                $this->warn("Failed chunk #{$chunk->id}");
                continue;
            }

            $chunk->update([
                'embedding_vector' => $vector,
                'embedding_model' => $geminiService->embeddingModel(),
                'embedded_at' => now(),
                'embedding_status' => AiProcessingStatus::COMPLETED,
            ]);

            $success++;
            $this->line("Embedded chunk #{$chunk->id}");
        }

        $this->refreshSourceIndexingStatuses($sourceIds->all());

        $this->info("Embedding finished. Success: {$success}, Failed: {$failed}.");

        return $failed > 0 ? self::FAILURE : self::SUCCESS;
    }

    private function refreshSourceIndexingStatuses(array $sourceIds): void
    {
        AiKnowledgeSource::whereIn('id', $sourceIds)
            ->withCount([
                'chunks',
                'chunks as completed_embedding_chunks_count' => fn ($query) => $query
                    ->where('embedding_status', AiProcessingStatus::COMPLETED->value)
                    ->whereNotNull('embedding_vector'),
                'chunks as failed_embedding_chunks_count' => fn ($query) => $query
                    ->where('embedding_status', AiProcessingStatus::FAILED->value),
            ])
            ->get()
            ->each(function (AiKnowledgeSource $source) {
                if ($source->chunks_count === 0) {
                    $source->update([
                        'indexing_status' => AiProcessingStatus::FAILED,
                        'status' => AiSourceStatus::FAILED,
                    ]);

                    return;
                }

                if ($source->completed_embedding_chunks_count === $source->chunks_count) {
                    $source->update([
                        'indexing_status' => AiProcessingStatus::COMPLETED,
                        'status' => $source->is_active ? AiSourceStatus::ACTIVE : AiSourceStatus::READY,
                    ]);

                    return;
                }

                if ($source->failed_embedding_chunks_count > 0
                    && ($source->completed_embedding_chunks_count + $source->failed_embedding_chunks_count) === $source->chunks_count) {
                    $source->update([
                        'indexing_status' => AiProcessingStatus::FAILED,
                        'status' => AiSourceStatus::FAILED,
                    ]);

                    return;
                }

                $source->update([
                    'indexing_status' => AiProcessingStatus::PENDING,
                    'status' => $source->is_active ? AiSourceStatus::INDEXED : AiSourceStatus::READY,
                ]);
            });
    }
}
