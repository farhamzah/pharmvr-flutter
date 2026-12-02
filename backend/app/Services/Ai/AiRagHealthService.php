<?php

namespace App\Services\Ai;

use App\Enums\ChatSender;
use App\Models\AiChatMessage;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class AiRagHealthService
{
    public function __construct(private AiKnowledgeQualityService $qualityService)
    {
    }

    public function summarize(?int $days = null, float $lowConfidenceThreshold = 0.5): array
    {
        $messages = $this->assistantMessagesQuery($days)
            ->with('session.module')
            ->latest()
            ->get();
        $knowledgeBase = $this->qualityService->knowledgeBaseSummary();

        $total = $messages->count();
        $grounded = $messages->where('response_mode', 'grounded')->count();
        $restricted = $messages->where('response_mode', 'restricted')->count();
        $noSource = $messages->whereNotNull('no_source_reason')->count();
        $lowConfidence = $messages
            ->filter(fn (AiChatMessage $message) => $this->confidence($message) < $lowConfidenceThreshold)
            ->count();

        return [
            'period_days' => $days,
            'total_assistant_messages' => $total,
            'grounded_messages' => $grounded,
            'restricted_messages' => $restricted,
            'no_source_messages' => $noSource,
            'low_confidence_messages' => $lowConfidence,
            'average_confidence' => $this->averageConfidence($messages),
            'grounded_rate' => $this->percentage($grounded, $total),
            'no_source_rate' => $this->percentage($noSource, $total),
            'low_confidence_rate' => $this->percentage($lowConfidence, $total),
            'retrieval_methods' => $this->countByField($messages, 'retrieval_method'),
            'no_source_reasons' => $this->countByField($messages, 'no_source_reason'),
            'top_sources' => $this->topSources($messages),
            'recent_low_confidence' => $this->recentLowConfidence($messages, $lowConfidenceThreshold),
            'knowledge_base' => $knowledgeBase,
            'warnings' => $this->warnings($total, $grounded, $noSource, $lowConfidence, $knowledgeBase),
        ];
    }

    private function assistantMessagesQuery(?int $days): Builder
    {
        return AiChatMessage::query()
            ->where('sender', ChatSender::ASSISTANT->value)
            ->when($days !== null, fn (Builder $query) => $query->where('created_at', '>=', now()->subDays($days)));
    }

    private function averageConfidence(Collection $messages): ?float
    {
        $confidences = $messages
            ->map(fn (AiChatMessage $message) => $message->confidence_score)
            ->filter(fn ($confidence) => $confidence !== null)
            ->map(fn ($confidence) => (float) $confidence);

        if ($confidences->isEmpty()) {
            return null;
        }

        return round($confidences->avg(), 2);
    }

    private function percentage(int $value, int $total): float
    {
        return $total > 0 ? round(($value / $total) * 100, 1) : 0.0;
    }

    private function countByField(Collection $messages, string $field): array
    {
        return $messages
            ->map(fn (AiChatMessage $message) => $message->{$field})
            ->filter()
            ->countBy()
            ->sortDesc()
            ->all();
    }

    private function topSources(Collection $messages, int $limit = 8): array
    {
        return $messages
            ->flatMap(function (AiChatMessage $message) {
                return collect($message->cited_sources_json ?? [])
                    ->map(function (array $source) {
                        return [
                            'source_id' => $source['source_id'] ?? null,
                            'title' => $source['title'] ?? 'Unknown source',
                        ];
                    })
                    ->filter(fn (array $source) => $source['source_id'] !== null);
            })
            ->groupBy(fn (array $source) => $source['source_id'] . '|' . $source['title'])
            ->map(fn (Collection $items) => [
                'source_id' => $items->first()['source_id'],
                'title' => $items->first()['title'],
                'uses' => $items->count(),
            ])
            ->sortByDesc('uses')
            ->take($limit)
            ->values()
            ->all();
    }

    private function recentLowConfidence(Collection $messages, float $threshold, int $limit = 5): array
    {
        return $messages
            ->filter(fn (AiChatMessage $message) => $this->confidence($message) < $threshold)
            ->take($limit)
            ->map(fn (AiChatMessage $message) => [
                'id' => $message->id,
                'session_id' => $message->session_id,
                'module' => $message->session?->module?->title,
                'confidence_score' => $this->confidence($message),
                'response_mode' => $message->response_mode,
                'no_source_reason' => $message->no_source_reason,
                'message_preview' => mb_substr($message->message_text, 0, 140),
                'created_at' => $message->created_at?->toDateTimeString(),
            ])
            ->values()
            ->all();
    }

    private function warnings(int $total, int $grounded, int $noSource, int $lowConfidence, array $knowledgeBase): array
    {
        $warnings = [];

        if ($knowledgeBase['active_sources_without_chunks'] > 0) {
            $warnings[] = "{$knowledgeBase['active_sources_without_chunks']} active source belum punya chunk. Reprocess atau nonaktifkan source tersebut.";
        }

        if ($knowledgeBase['total_chunks'] > 0 && $knowledgeBase['embedding_coverage'] < 0.8) {
            $warnings[] = 'Embedding coverage masih ' . round($knowledgeBase['embedding_coverage'] * 100, 1) . '%. Jalankan ai:embed-knowledge sampai mayoritas chunk semantic-ready.';
        }

        if ($total === 0) {
            $warnings[] = 'Belum ada pesan AI untuk dievaluasi.';
            return $warnings;
        }

        if ($this->percentage($grounded, $total) < 60) {
            $warnings[] = 'Grounded rate masih rendah. Tambahkan knowledge source atau perbaiki topik/chunk.';
        }

        if ($this->percentage($noSource, $total) > 25) {
            $warnings[] = 'No-source rate tinggi. Banyak pertanyaan domain farmasi belum menemukan referensi.';
        }

        if ($this->percentage($lowConfidence, $total) > 30) {
            $warnings[] = 'Low-confidence rate tinggi. Review retrieval ranking dan kualitas dokumen sumber.';
        }

        return $warnings;
    }

    private function confidence(AiChatMessage $message): float
    {
        return $message->confidence_score === null ? 0.0 : (float) $message->confidence_score;
    }
}
