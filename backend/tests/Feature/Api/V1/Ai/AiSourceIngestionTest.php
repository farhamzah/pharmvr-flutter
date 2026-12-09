<?php

namespace Tests\Feature\Api\V1\Ai;

use App\Enums\AiProcessingStatus;
use App\Enums\AiSourceStatus;
use App\Enums\SourceType;
use App\Enums\TrustLevel;
use App\Models\AiKnowledgeSource;
use App\Services\Ai\AiSourceIngestionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class AiSourceIngestionTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_creates_section_chunks_and_skips_duplicate_chunk_text(): void
    {
        $source = AiKnowledgeSource::create([
            'title' => 'Manual Cleanroom',
            'slug' => 'manual-cleanroom',
            'source_type' => SourceType::MANUAL,
            'trust_level' => TrustLevel::VERIFIED,
            'content' => "1. Gowning Dasar\nPersonil wajib mencuci tangan sebelum masuk cleanroom.\n\n1. Gowning Dasar\nPersonil wajib mencuci tangan sebelum masuk cleanroom.",
            'is_active' => true,
        ]);

        $result = app(AiSourceIngestionService::class)->processSource($source);

        $source->refresh();
        $chunk = $source->chunks()->first();

        $this->assertTrue($result);
        $this->assertSame(AiProcessingStatus::COMPLETED, $source->parsing_status);
        $this->assertSame(AiSourceStatus::ACTIVE, $source->status);
        $this->assertSame(1, $source->total_chunks);
        $this->assertSame(1, $source->chunks()->count());
        $this->assertSame('1. Gowning Dasar', $chunk->section_title);
        $this->assertNotEmpty($chunk->chunk_hash);
        $this->assertSame(0, $chunk->chunk_index);
    }
}
