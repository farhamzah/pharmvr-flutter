<?php

namespace Tests\Feature\Api\V1\Ai;

use App\Enums\ChatPlatform;
use App\Enums\ChatSender;
use App\Enums\ChatSessionStatus;
use App\Models\AiChatMessage;
use App\Models\AiChatSession;
use App\Models\TrainingModule;
use App\Services\Ai\AiRagHealthService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class AiRagHealthTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_summarizes_rag_health_from_stored_assistant_messages(): void
    {
        $module = TrainingModule::create([
            'title' => 'GMP Dasar',
            'slug' => 'gmp-dasar',
            'description' => 'Modul GMP dasar',
            'is_active' => true,
        ]);

        $session = AiChatSession::create([
            'platform' => ChatPlatform::WEB,
            'module_id' => $module->id,
            'session_title' => 'Evaluasi RAG',
            'status' => ChatSessionStatus::ACTIVE,
        ]);

        AiChatMessage::create([
            'session_id' => $session->id,
            'sender' => ChatSender::ASSISTANT,
            'message_text' => 'Jawaban grounded tentang gowning.',
            'response_mode' => 'grounded',
            'retrieval_method' => 'hybrid_keyword',
            'confidence_score' => 0.82,
            'cited_sources_json' => [
                ['source_id' => 10, 'title' => 'Manual CPOB'],
            ],
        ]);

        AiChatMessage::create([
            'session_id' => $session->id,
            'sender' => ChatSender::ASSISTANT,
            'message_text' => 'Belum menemukan referensi.',
            'response_mode' => 'neutral',
            'retrieval_method' => 'hybrid_keyword',
            'no_source_reason' => 'no_relevant_source',
            'confidence_score' => 0.35,
        ]);

        $summary = app(AiRagHealthService::class)->summarize();

        $this->assertSame(2, $summary['total_assistant_messages']);
        $this->assertSame(1, $summary['grounded_messages']);
        $this->assertSame(1, $summary['no_source_messages']);
        $this->assertSame(1, $summary['low_confidence_messages']);
        $this->assertSame(50.0, $summary['grounded_rate']);
        $this->assertSame(0.59, $summary['average_confidence']);
        $this->assertSame(2, $summary['retrieval_methods']['hybrid_keyword']);
        $this->assertSame(1, $summary['no_source_reasons']['no_relevant_source']);
        $this->assertSame('Manual CPOB', $summary['top_sources'][0]['title']);
    }

    #[Test]
    public function command_outputs_rag_health_report(): void
    {
        $this->artisan('ai:rag-health --json')
            ->expectsOutputToContain('total_assistant_messages')
            ->assertExitCode(0);
    }
}
