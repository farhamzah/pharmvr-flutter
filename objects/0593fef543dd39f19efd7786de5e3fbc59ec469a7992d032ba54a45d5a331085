<?php

namespace Tests\Feature\Api\V1\Ai;

use App\Enums\AiProcessingStatus;
use App\Enums\AiSourceStatus;
use App\Enums\ChatPlatform;
use App\Enums\ChatSessionStatus;
use App\Enums\SourceType;
use App\Enums\TrustLevel;
use App\Models\AiChatSession;
use App\Models\AiKnowledgeChunk;
use App\Models\AiKnowledgeSource;
use App\Models\TrainingModule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AiAssistantChatSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_cannot_ask_against_another_users_ai_session(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        $session = AiChatSession::create([
            'user_id' => $owner->id,
            'platform' => ChatPlatform::MOBILE,
            'session_title' => 'Private Session',
            'assistant_mode' => 'training_support',
            'status' => ChatSessionStatus::ACTIVE,
        ]);

        $this->actingAs($intruder)
            ->postJson('/api/v1/ai-assistant/chat/ask', [
                'session_id' => $session->id,
                'question' => 'Apa itu CPOB?',
                'assistant_mode' => 'training_support',
                'platform' => 'mobile',
            ])
            ->assertForbidden();
    }

    public function test_trusted_ai_chat_uses_module_context_and_returns_source_metadata(): void
    {
        $user = User::factory()->create();
        $module = TrainingModule::create([
            'title' => 'CPOB Dasar',
            'slug' => 'cpob-dasar',
            'description' => 'Modul CPOB dasar',
            'is_active' => true,
        ]);

        $source = AiKnowledgeSource::create([
            'module_id' => $module->id,
            'title' => 'Checklist Line Clearance',
            'slug' => 'checklist-line-clearance',
            'description' => 'Checklist line clearance sebelum produksi.',
            'category' => 'SOP',
            'topic' => 'Line clearance',
            'source_type' => SourceType::MANUAL,
            'url' => 'https://example.com/line-clearance',
            'content' => 'Line clearance memastikan area produksi bersih dari material, label, dan dokumen batch sebelumnya sebelum proses baru dimulai.',
            'language' => 'id',
            'trust_level' => TrustLevel::VERIFIED,
            'status' => AiSourceStatus::ACTIVE,
            'is_active' => true,
            'parsing_status' => AiProcessingStatus::COMPLETED,
            'indexing_status' => AiProcessingStatus::PENDING,
            'total_chunks' => 1,
        ]);

        AiKnowledgeChunk::create([
            'source_id' => $source->id,
            'chunk_index' => 0,
            'section_title' => 'Definisi',
            'chunk_text' => 'Line clearance memastikan area produksi bersih dari material, label, dan dokumen batch sebelumnya sebelum proses baru dimulai.',
            'token_count' => 20,
            'embedding_status' => AiProcessingStatus::PENDING,
            'chunk_hash' => hash('sha256', 'line-clearance'),
        ]);

        $start = $this->actingAs($user)
            ->postJson('/api/v1/ai-assistant/chat/start', [
                'platform' => 'mobile',
                'module_id' => $module->id,
                'session_title' => 'Tanya materi line clearance',
                'assistant_mode' => 'training_support',
            ])
            ->assertCreated()
            ->assertJsonPath('data.module_id', $module->id);

        $sessionId = $start->json('data.id');

        $this->actingAs($user)
            ->postJson('/api/v1/ai-assistant/chat/ask', [
                'session_id' => $sessionId,
                'question' => 'Apa itu line clearance dalam produksi farmasi?',
                'assistant_mode' => 'training_support',
                'platform' => 'mobile',
                'module_id' => $module->id,
            ])
            ->assertOk()
            ->assertJsonPath('data.response_mode', 'grounded')
            ->assertJsonPath('data.cited_sources_json.0.title', 'Checklist Line Clearance')
            ->assertJsonPath('data.cited_sources_json.0.topic', 'Line clearance')
            ->assertJsonPath('data.cited_sources_json.0.source_type', 'manual')
            ->assertJsonPath('data.cited_sources_json.0.url', 'https://example.com/line-clearance');
    }
}
