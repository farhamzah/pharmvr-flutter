<?php

namespace Tests\Unit;

use App\Services\Ai\AiChunkingService;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

class AiChunkingServiceTest extends TestCase
{
    #[Test]
    public function it_preserves_likely_section_titles(): void
    {
        $service = new AiChunkingService();

        $chunks = $service->splitIntoStructuredChunks(
            "1. Gowning Dasar\nPersonil wajib mencuci tangan sebelum masuk cleanroom.\n\n2. Line Clearance\nLine clearance memastikan tidak ada sisa batch sebelumnya.",
            500,
            50
        );

        $titles = array_column($chunks, 'section_title');

        $this->assertContains('1. Gowning Dasar', $titles);
        $this->assertContains('2. Line Clearance', $titles);
    }

    #[Test]
    public function it_prefers_sentence_boundaries_when_splitting_long_text(): void
    {
        $service = new AiChunkingService();
        $text = str_repeat('Personil memakai APD sesuai kelas kebersihan. Area kerja dicek sebelum proses dimulai. ', 8);

        $chunks = $service->splitIntoStructuredChunks($text, 180, 30);

        $this->assertGreaterThan(1, count($chunks));
        $this->assertStringEndsWith('.', trim($chunks[0]['text']));
    }
}
