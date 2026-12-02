<?php

namespace App\Services\Ai;

use App\Enums\AiProcessingStatus;
use App\Models\AiKnowledgeChunk;
use App\Models\AiKnowledgeSource;

class AiKnowledgeQualityService
{
    public function activationCheck(AiKnowledgeSource $source): array
    {
        $source->loadCount('chunks');
        $errors = [];
        $warnings = [];

        if ((int) $source->chunks_count === 0) {
            $errors[] = 'Knowledge source belum memiliki chunk. Reprocess source terlebih dahulu.';
        }

        if (($source->parsing_status?->value ?? (string) $source->parsing_status) !== AiProcessingStatus::COMPLETED->value) {
            $errors[] = 'Parsing source belum completed.';
        }

        $coverage = $this->embeddingCoverageForSource($source);
        $threshold = (float) config('ai.quality.embedding_activation_threshold', 0.8);

        if ($coverage['total_chunks'] > 0 && $coverage['coverage'] < $threshold) {
            $warnings[] = 'Embedding coverage masih ' . round($coverage['coverage'] * 100, 1) . '%. Semantic retrieval belum optimal.';
        }

        if (config('ai.quality.require_embeddings_for_active', false) && $coverage['coverage'] < $threshold) {
            $errors[] = 'Embedding coverage belum memenuhi threshold ' . round($threshold * 100) . '%.';
        }

        return [
            'ok' => empty($errors),
            'errors' => $errors,
            'warnings' => $warnings,
            'embedding' => $coverage,
        ];
    }

    public function embeddingCoverageForSource(AiKnowledgeSource $source): array
    {
        $total = $source->chunks()->count();
        $completed = $source->chunks()
            ->where('embedding_status', AiProcessingStatus::COMPLETED->value)
            ->whereNotNull('embedding_vector')
            ->count();

        return [
            'total_chunks' => $total,
            'embedded_chunks' => $completed,
            'pending_chunks' => max(0, $total - $completed),
            'coverage' => $total > 0 ? round($completed / $total, 4) : 0.0,
        ];
    }

    public function knowledgeBaseSummary(): array
    {
        $totalSources = AiKnowledgeSource::count();
        $activeSources = AiKnowledgeSource::where('is_active', true)->count();
        $activeWithoutChunks = AiKnowledgeSource::where('is_active', true)
            ->whereDoesntHave('chunks')
            ->count();

        $totalChunks = AiKnowledgeChunk::count();
        $embeddedChunks = AiKnowledgeChunk::where('embedding_status', AiProcessingStatus::COMPLETED->value)
            ->whereNotNull('embedding_vector')
            ->count();
        $failedEmbeddings = AiKnowledgeChunk::where('embedding_status', AiProcessingStatus::FAILED->value)->count();

        return [
            'total_sources' => $totalSources,
            'active_sources' => $activeSources,
            'active_sources_without_chunks' => $activeWithoutChunks,
            'total_chunks' => $totalChunks,
            'embedded_chunks' => $embeddedChunks,
            'pending_embedding_chunks' => max(0, $totalChunks - $embeddedChunks - $failedEmbeddings),
            'failed_embedding_chunks' => $failedEmbeddings,
            'embedding_coverage' => $totalChunks > 0 ? round($embeddedChunks / $totalChunks, 4) : 0.0,
        ];
    }
}
