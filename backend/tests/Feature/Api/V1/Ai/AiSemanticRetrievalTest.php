<?php

namespace Tests\Feature\Api\V1\Ai;

use App\Enums\AiProcessingStatus;
use App\Enums\SourceType;
use App\Enums\TrustLevel;
use App\Models\AiKnowledgeChunk;
use App\Models\AiKnowledgeSource;
use App\Services\Ai\AiRetrievalService;
use App\Services\Ai\GeminiService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class AiSemanticRetrievalTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function semantic_retrieval_can_find_chunks_without_keyword_overlap(): void
    {
        $source = AiKnowledgeSource::create([
            'title' => 'Manual CPOB',
            'slug' => 'manual-cpob',
            'source_type' => SourceType::MANUAL,
            'trust_level' => TrustLevel::VERIFIED,
            'is_active' => true,
        ]);

        $matchingChunk = AiKnowledgeChunk::create([
            'source_id' => $source->id,
            'chunk_index' => 0,
            'section_title' => 'Sterile Handling',
            'chunk_text' => 'Operators must keep aseptic barriers intact during filling.',
            'embedding_status' => AiProcessingStatus::COMPLETED,
            'embedding_vector' => [1.0, 0.0],
        ]);

        AiKnowledgeChunk::create([
            'source_id' => $source->id,
            'chunk_index' => 1,
            'section_title' => 'Warehouse',
            'chunk_text' => 'Temperature records are reviewed for warehouse storage.',
            'embedding_status' => AiProcessingStatus::COMPLETED,
            'embedding_vector' => [0.0, 1.0],
        ]);

        $this->app->instance(GeminiService::class, new class extends GeminiService {
            public function __construct()
            {
            }

            public function generateEmbedding(string $text, string $type = 'query', ?string $title = null): ?array
            {
                return [1.0, 0.0];
            }

            public function embeddingModel(): string
            {
                return 'fake-embedding';
            }
        });

        $retrieval = $this->app->make(AiRetrievalService::class);
        $chunks = $retrieval->retrieveRelevantChunks('bagaimana menjaga area tetap steril', null, 3);

        $this->assertSame($matchingChunk->id, $chunks->first()->id);
        $this->assertSame('semantic_hybrid', $retrieval->lastStats()['method']);
        $this->assertSame(1, $retrieval->lastStats()['semantic_candidate_count']);
    }

    #[Test]
    public function embed_knowledge_command_stores_embedding_vectors(): void
    {
        config([
            'services.gemini.key' => 'test-key',
            'services.gemini.embedding_model' => 'gemini-embedding-2',
            'services.gemini.embedding_dimensions' => 2,
        ]);

        Http::fake([
            'https://generativelanguage.googleapis.com/*' => Http::response([
                'embedding' => [
                    'values' => [0.25, 0.75],
                ],
            ], 200),
        ]);

        $source = AiKnowledgeSource::create([
            'title' => 'Manual CPOB',
            'slug' => 'manual-cpob',
            'source_type' => SourceType::MANUAL,
            'trust_level' => TrustLevel::VERIFIED,
            'is_active' => true,
        ]);

        $chunk = AiKnowledgeChunk::create([
            'source_id' => $source->id,
            'chunk_index' => 0,
            'section_title' => 'Gowning',
            'chunk_text' => 'Personil wajib memakai APD sebelum masuk cleanroom.',
            'embedding_status' => AiProcessingStatus::PENDING,
        ]);

        $this->artisan('ai:embed-knowledge --limit=1')
            ->expectsOutputToContain('Embedding finished. Success: 1, Failed: 0.')
            ->assertExitCode(0);

        $chunk->refresh();

        $this->assertSame(AiProcessingStatus::COMPLETED, $chunk->embedding_status);
        $this->assertSame([0.25, 0.75], $chunk->embedding_vector);
        $this->assertSame('gemini-embedding-2', $chunk->embedding_model);
        $this->assertNotNull($chunk->embedded_at);
    }
}
