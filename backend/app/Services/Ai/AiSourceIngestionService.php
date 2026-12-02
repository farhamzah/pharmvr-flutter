<?php

namespace App\Services\Ai;

use App\Models\AiKnowledgeSource;
use App\Models\AiKnowledgeChunk;
use App\Enums\AiProcessingStatus;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AiSourceIngestionService
{
    protected $chunkingService;

    public function __construct(AiChunkingService $chunkingService)
    {
        $this->chunkingService = $chunkingService;
    }

    /**
     * Process a knowledge source: parse, chunk, and store.
     */
    public function processSource(AiKnowledgeSource $source): bool
    {
        $source->update([
            'parsing_status' => AiProcessingStatus::PROCESSING,
            'status' => \App\Enums\AiSourceStatus::PROCESSING,
        ]);

        try {
            $text = $this->extractText($source);
            
            // Foolproof sanitization for UTF-8 using iconv //IGNORE
            // This will strip any bytes that are not valid UTF-8
            $text = iconv('UTF-8', 'UTF-8//IGNORE', $text);
            // Remove control characters except for newline/tab
            $text = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $text);
            
            if (empty($text)) {
                throw new \Exception("Could not extract text from source.");
            }

            // Delete old chunks if re-processing
            $source->chunks()->delete();

            $chunks = $this->chunkingService->splitIntoStructuredChunks($text);
            \Log::info("Source {$source->id} split into " . count($chunks) . " chunks.");

            $createdCount = 0;
            $seenHashes = [];

            foreach ($chunks as $index => $chunkText) {
                try {
                    $text = trim($chunkText['text'] ?? '');
                    $hash = hash('sha256', $text);

                    if ($text === '' || isset($seenHashes[$hash])) {
                        continue;
                    }

                    $seenHashes[$hash] = true;

                    AiKnowledgeChunk::create([
                        'source_id' => $source->id,
                        'chunk_index' => $createdCount,
                        'section_title' => $chunkText['section_title'] ?? null,
                        'chunk_text' => $text,
                        'token_count' => $this->chunkingService->estimateTokenCount($text),
                        'chunk_hash' => $hash,
                        'embedding_status' => AiProcessingStatus::PENDING,
                    ]);

                    $createdCount++;
                } catch (\Exception $chunkError) {
                    \Log::error("Failed to create chunk {$index} for source {$source->id}: " . $chunkError->getMessage());
                    throw $chunkError;
                }
            }

            $source->update([
                'parsing_status' => AiProcessingStatus::COMPLETED,
                'total_chunks' => $createdCount,
                'indexing_status' => AiProcessingStatus::PENDING,
                'status' => \App\Enums\AiSourceStatus::INDEXED,
            ]);

            // If we're not actually doing remote vector indexing yet, we can move to READY
            // but for now let's stick to INDEXED to show the lifecycle.
            // If is_active is true, we should probably move to ACTIVE.
            if ($source->is_active) {
                $source->update(['status' => \App\Enums\AiSourceStatus::ACTIVE]);
            } else {
                $source->update(['status' => \App\Enums\AiSourceStatus::READY]);
            }

            return true;
        } catch (\Exception $e) {
            $source->update([
                'parsing_status' => AiProcessingStatus::FAILED,
                'status' => \App\Enums\AiSourceStatus::FAILED,
            ]);
            \Log::error("Ingestion failed for source {$source->id}: " . $e->getMessage() . " at " . $e->getFile() . ":" . $e->getLine());
            \Log::error($e->getTraceAsString());
            return false;
        }
    }

    /**
     * Extracts text based on source type.
     */
    protected function extractText(AiKnowledgeSource $source): string
    {
        // 1. Use manual content if provided (highest priority)
        if ($source->content) {
            return $source->content;
        }

        // 2. Handle Text-based File Uploads (txt, md)
        if (in_array($source->source_type->value, ['txt', 'md'])) {
            if ($source->file_path && Storage::disk('public')->exists($source->file_path)) {
                return Storage::disk('public')->get($source->file_path);
            }
        }

        // 3. Handle Web Sources
        if ($source->source_type->value === 'web') {
            return $this->extractWebText($source);
        }

        // 4. Handle PDF/DOCX
        if (in_array($source->source_type->value, ['pdf', 'docx'])) {
            if ($source->file_path && Storage::disk('public')->exists($source->file_path)) {
                $absolutePath = Storage::disk('public')->path($source->file_path);
                
                try {
                    if ($source->source_type->value === 'pdf') {
                        $parser = new \Smalot\PdfParser\Parser();
                        $pdf = $parser->parseFile($absolutePath);
                        return $pdf->getText();
                    }
                    
                    // Note: DOCX would require another library like PhpWord or a custom script.
                    // For now we prioritize PDF as that's what the CPOB book is.
                } catch (\Exception $e) {
                    \Log::error("Failed to parse {$source->source_type->value} for source {$source->id}: " . $e->getMessage());
                    // Fallback to description
                    return $source->description ?? "Failed to extract content from {$source->source_type->value}.";
                }
            }
        }

        // 5. Fallback for other types
        return $source->description ?? '';
    }

    private function extractWebText(AiKnowledgeSource $source): string
    {
        if (!$source->url) {
            throw new \Exception('Web source URL is missing.');
        }

        $response = Http::timeout(15)
            ->withHeaders([
                'User-Agent' => 'PharmVR-RAGBot/1.0 (+https://pharmvr.local)',
            ])
            ->get($source->url);

        if (!$response->successful()) {
            throw new \Exception("Failed to fetch web source. HTTP status {$response->status()}.");
        }

        $body = $response->body();
        $body = preg_replace('#<(script|style|noscript|svg|canvas)[^>]*>.*?</\1>#is', ' ', $body) ?? $body;
        $text = html_entity_decode(strip_tags($body), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = trim(preg_replace('/\s+/', ' ', $text) ?? '');

        if (mb_strlen($text) < 200) {
            throw new \Exception('Fetched web source content is too short for reliable RAG ingestion.');
        }

        return $text;
    }
}
