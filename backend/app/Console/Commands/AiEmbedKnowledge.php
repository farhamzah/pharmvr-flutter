<?php

namespace App\Console\Commands;

use App\Enums\AiProcessingStatus;
use App\Models\AiKnowledgeChunk;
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

        $this->info("Embedding finished. Success: {$success}, Failed: {$failed}.");

        return $failed > 0 ? self::FAILURE : self::SUCCESS;
    }
}
