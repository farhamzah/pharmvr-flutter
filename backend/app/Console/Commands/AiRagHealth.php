<?php

namespace App\Console\Commands;

use App\Services\Ai\AiRagHealthService;
use Illuminate\Console\Command;

class AiRagHealth extends Command
{
    protected $signature = 'ai:rag-health
        {--days= : Limit report to messages created in the last N days}
        {--threshold=0.5 : Confidence threshold for low-confidence messages}
        {--json : Output raw JSON instead of tables}';

    protected $description = 'Summarize PharmAI RAG grounding, confidence, no-source cases, and cited source usage.';

    public function handle(AiRagHealthService $healthService): int
    {
        $days = $this->option('days') !== null ? (int) $this->option('days') : null;
        $threshold = (float) $this->option('threshold');
        $summary = $healthService->summarize($days, $threshold);

        if ($this->option('json')) {
            $this->line(json_encode($summary, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
            return self::SUCCESS;
        }

        $this->info('PharmAI RAG Health');

        $this->table(['Metric', 'Value'], [
            ['Period', $days ? "Last {$days} days" : 'All time'],
            ['Assistant messages', $summary['total_assistant_messages']],
            ['Grounded messages', $summary['grounded_messages'] . ' (' . $summary['grounded_rate'] . '%)'],
            ['No-source messages', $summary['no_source_messages'] . ' (' . $summary['no_source_rate'] . '%)'],
            ['Restricted messages', $summary['restricted_messages']],
            ['Low-confidence messages', $summary['low_confidence_messages'] . ' (' . $summary['low_confidence_rate'] . '%)'],
            ['Average confidence', $summary['average_confidence'] ?? '-'],
        ]);

        $this->displayKnowledgeBase($summary['knowledge_base']);
        $this->displayAssociativeTable('Retrieval Methods', $summary['retrieval_methods']);
        $this->displayAssociativeTable('No Source Reasons', $summary['no_source_reasons']);
        $this->displayTopSources($summary['top_sources']);
        $this->displayLowConfidence($summary['recent_low_confidence']);

        if (!empty($summary['warnings'])) {
            $this->warn('Warnings');
            foreach ($summary['warnings'] as $warning) {
                $this->line('- ' . $warning);
            }
        }

        return self::SUCCESS;
    }

    private function displayKnowledgeBase(array $knowledgeBase): void
    {
        $this->newLine();
        $this->line('Knowledge Base');
        $this->table(['Metric', 'Value'], [
            ['Sources', $knowledgeBase['total_sources']],
            ['Active sources', $knowledgeBase['active_sources']],
            ['Active without chunks', $knowledgeBase['active_sources_without_chunks']],
            ['Chunks', $knowledgeBase['total_chunks']],
            ['Embedded chunks', $knowledgeBase['embedded_chunks']],
            ['Pending embeddings', $knowledgeBase['pending_embedding_chunks']],
            ['Failed embeddings', $knowledgeBase['failed_embedding_chunks']],
            ['Embedding coverage', round($knowledgeBase['embedding_coverage'] * 100, 1) . '%'],
        ]);
    }

    private function displayAssociativeTable(string $title, array $items): void
    {
        if (empty($items)) {
            return;
        }

        $this->newLine();
        $this->line($title);
        $this->table(
            ['Name', 'Count'],
            collect($items)->map(fn ($count, $name) => [$name, $count])->values()->all()
        );
    }

    private function displayTopSources(array $sources): void
    {
        if (empty($sources)) {
            return;
        }

        $this->newLine();
        $this->line('Top Cited Sources');
        $this->table(
            ['Source ID', 'Title', 'Uses'],
            collect($sources)
                ->map(fn (array $source) => [$source['source_id'], $source['title'], $source['uses']])
                ->all()
        );
    }

    private function displayLowConfidence(array $messages): void
    {
        if (empty($messages)) {
            return;
        }

        $this->newLine();
        $this->line('Recent Low Confidence Messages');
        $this->table(
            ['ID', 'Session', 'Confidence', 'Mode', 'Reason', 'Preview'],
            collect($messages)
                ->map(fn (array $message) => [
                    $message['id'],
                    $message['session_id'],
                    $message['confidence_score'],
                    $message['response_mode'] ?? '-',
                    $message['no_source_reason'] ?? '-',
                    $message['message_preview'],
                ])
                ->all()
        );
    }
}
