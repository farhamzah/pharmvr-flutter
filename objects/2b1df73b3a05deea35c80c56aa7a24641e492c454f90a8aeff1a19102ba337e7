<?php

namespace App\Services\Ai;

use App\Models\AiChatSession;
use App\Models\AiChatMessage;
use App\Models\TrainingModule;
use App\Enums\ChatSender;
use App\Services\Ai\GeminiService; // Added this line
use Illuminate\Support\Str;

class AiAnswerService
{
    protected $retrievalService;
    protected $geminiService; // Added this line
    
    // Domain rules for industrial pharmacy
    protected array $supportedTopics = [
        'GMP', 'CPOB', 'cleanroom', 'gowning', 'line clearance', 
        'pharmaceutical production', 'QA', 'QC', 'IPC', 'SOP', 'equipment', 'learning module',
        'farmasi', 'obat', 'cara pembuatan obat', 'ruang bersih', 'sanitasi',
        'validasi', 'kualifikasi', 'deviasi', 'capa', 'audit', 'batch record',
        'dokumentasi', 'produksi', 'kontaminasi', 'higiene', 'penimbangan',
        'granulasi', 'tabletting', 'coating', 'blistering', 'pembersihan',
        'bahan baku', 'gudang', 'karantina', 'released', 'rejected',
    ];

    public function __construct(AiRetrievalService $retrievalService, GeminiService $geminiService) // Modified this line
    {
        $this->retrievalService = $retrievalService;
        $this->geminiService = $geminiService; // Added this line
    }

    /**
     * Enforces domain rules and generates a structured answer.
     */
    public function generateAnswer(string $question, AiChatSession $session): array
    {
        // 1. Safety / Domain check
        if (!$this->isTopicSupported($question)) {
            return $this->refuseQuestion();
        }

        // 2. Retrieval
        $chunks = $this->retrievalService->retrieveRelevantChunks($question, $session->module);
        $retrievalStats = $this->retrievalService->lastStats();
        
        if ($chunks->isEmpty()) {
            return $this->handleNoSourceFound($session);
        }

        // 3. Prompt Assembly (Ready for OpenAI/GPT call)
        $contextText = $chunks->pluck('chunk_text')->implode("\n\n---\n\n");
        $answerText = $this->generateGroundedResponse($question, $contextText, $session->assistant_mode, $session->platform?->value);
        
        // 4. Citation Formatting
        $citations = $chunks->map(function ($chunk) {
            $source = $chunk->source;

            return [
                'source_id' => $chunk->source_id,
                'chunk_id' => $chunk->id,
                'title' => $source?->title ?? 'Unknown source',
                'category' => $source?->category ?? 'General',
                'topic' => $source?->topic,
                'source_type' => $source?->source_type?->value ?? (string) $source?->source_type,
                'url' => $source?->url,
                'page_number' => $chunk->page_number,
                'section_title' => $chunk->section_title,
                'trust_level' => $source?->trust_level?->value ?? (string) $source?->trust_level ?: 'verified',
                'excerpt' => Str::limit($chunk->chunk_text, 200)
            ];
        })->unique('source_id')->values()->toArray();

        // 5. Build Result
        $isVr = ($session->platform === \App\Enums\ChatPlatform::VR || $session->assistant_mode === 'vr_concise');
        $responseMode = $isVr ? 'vr_concise' : 'grounded';

        return [
            'session_id' => $session->id,
            'answer' => $answerText,
            'cited_sources' => $citations,
            'suggested_followups' => $this->generateSuggestedFollowups($question, $session->assistant_mode),
            'confidence_score' => $this->confidenceFromRetrieval($retrievalStats),
            'response_mode' => $responseMode,
            'retrieval_method' => $retrievalStats['method'] ?? 'hybrid_keyword',
            'no_source_reason' => null,
        ];
    }

    protected function isTopicSupported(string $question): bool
    {
        $lowerQuestion = strtolower($question);
        foreach ($this->supportedTopics as $topic) {
            if (Str::contains($lowerQuestion, strtolower($topic))) {
                return true;
            }
        }
        return false;
    }

    protected function refuseQuestion(): array
    {
        return [
            'answer' => "Maaf, saya hanya dapat membantu topik farmasi industri, GMP/CPOB, cleanroom, dan prosedur pembelajaran terkait dokumen yang tersedia.",
            'cited_sources' => [],
            'suggested_followups' => ['Apa itu GMP?', 'Jelaskan gowning di cleanroom'],
            'confidence_score' => 0.0,
            'response_mode' => 'restricted',
            'retrieval_method' => 'none',
            'no_source_reason' => 'out_of_domain',
        ];
    }

    protected function handleNoSourceFound(AiChatSession $session): array
    {
        $isVr = ($session->platform === \App\Enums\ChatPlatform::VR || $session->assistant_mode === 'vr_concise');
        
        return [
            'answer' => "Pertanyaan Anda masuk dalam domain farmasi industri, namun saya tidak menemukan referensi spesifik dari dokumen terpercaya saat ini.",
            'cited_sources' => [],
            'suggested_followups' => ['Apa itu CPOB?'],
            'confidence_score' => 0.35,
            'response_mode' => $isVr ? 'vr_concise' : 'neutral',
            'retrieval_method' => 'hybrid_keyword',
            'no_source_reason' => 'no_relevant_source',
        ];
    }

    /**
     * Use Gemini LLM to generate a summarized response based on context.
     */
    protected function generateGroundedResponse(string $question, string $context, ?string $mode, ?string $platform = null): string
    {
        $isVr = ($platform === 'vr' || $mode === 'vr_concise');
        $llmResponse = null;
        
        if (!empty($context) && strlen($context) > 50) {
            // Construct a robust prompt for RAG
            $prompt = "You are an Industrial Pharmacy / GMP Expert assistant. " .
                     "Use the following technical context from a CPOB (Good Manufacturing Practice) document to answer the user's question accurately and professionally.\n\n" .
                     "CONTEXT:\n{$context}\n\n" .
                     "QUESTION:\n{$question}\n\n" .
                     "INSTRUCTIONS:\n" .
                     "1. Answer in Indonesian language.\n" .
                     "2. Provide a COMPLETE and detailed explanation. If listing items (like aspects/rules), list ALL OF THEM mentioned in the context.\n" .
                     "3. If the context doesn't contain the full answer, provide what is available and mention it's partial.\n" .
                     ($isVr ? "4. KEEP THE RESPONSE CONCISE (max 5 sentences) for VR display.\n" : "4. Use professional and informative tone. Do not truncate the list.\n") .
                     "ANSWER:";

            $llmResponse = $this->geminiService->generateResponse($prompt);

            if ($llmResponse) {
                return $llmResponse;
            }
        }

        return $this->extractiveFallback($context, $isVr);
    }

    private function extractiveFallback(string $context, bool $isVr): string
    {
        $clean = trim(preg_replace('/\s+/', ' ', $context) ?? '');

        if ($clean === '') {
            return 'Saya menemukan sumber, tetapi belum bisa menyusun jawaban yang andal dari konteks saat ini.';
        }

        $prefix = 'Berdasarkan sumber yang tersedia: ';
        $limit = $isVr ? 260 : 900;

        return Str::limit($prefix . $clean, $limit);
    }

    protected function generateSuggestedFollowups(string $question, ?string $mode): array
    {
        switch ($mode) {
            case 'gmp_expert':
                return ["Apa sanksi ketidakpatuhan GMP?", "Tunjukkan regulasi auditnya"];
            case 'training_support':
                return ["Berikan contoh kasus lainnya", "Ringkas poin penting ini"];
            case 'lab_procedures':
                return ["Bagaimana troubleshoot error?", "Tunjukkan checklist pembersihannya"];
            default:
                return ["Jelaskan prosedur regulasinya", "Bagaimana cara verifikasi hasilnya?"];
        }
    }

    protected function confidenceFromRetrieval(array $stats): float
    {
        $topScore = (float) ($stats['top_score'] ?? 0);
        $selectedCount = (int) ($stats['selected_count'] ?? 0);

        if ($selectedCount === 0 || $topScore <= 0) {
            return 0.35;
        }

        $scoreConfidence = min(0.45, $topScore / 100);
        $coverageConfidence = min(0.15, $selectedCount * 0.025);

        return round(min(0.95, 0.45 + $scoreConfidence + $coverageConfidence), 2);
    }
}
