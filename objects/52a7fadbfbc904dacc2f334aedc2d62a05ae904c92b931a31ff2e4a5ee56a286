<?php

namespace App\Services\Ai;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GeminiService
{
    protected string $apiKey;
    protected string $generationModel;
    protected string $embeddingModel;
    protected int $embeddingDimensions;

    public function __construct()
    {
        $this->apiKey = config('ai.providers.gemini.api_key')
            ?? config('services.gemini.key', '');
        $this->generationModel = (string) config('ai.providers.gemini.model', 'gemini-flash-latest');
        $this->embeddingModel = (string) config('ai.providers.gemini.embedding_model', 'gemini-embedding-2');
        $this->embeddingDimensions = (int) config('ai.providers.gemini.embedding_dimensions', 768);
    }

    /**
     * Generate a response from Gemini based on the provided prompt.
     */
    public function generateResponse(string $prompt, ?string $model = null, array $options = []): ?string
    {
        if (empty($this->apiKey)) {
            Log::warning('Gemini API Key is missing from ENV/Config.');
            return null;
        }

        $model = $model ?: $this->generationModel;
        $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent";

        try {
            Log::debug('Gemini Request: sending prompt to ' . $url);
            
            $response = Http::timeout((int) ($options['timeout'] ?? 45))->post("{$url}?key={$this->apiKey}", [
                'contents' => [
                    [
                        'parts' => [
                            ['text' => $prompt]
                        ]
                    ]
                ],
                'generationConfig' => [
                    'temperature' => $options['temperature'] ?? 0.35,
                    'topK' => $options['top_k'] ?? 40,
                    'topP' => $options['top_p'] ?? 0.9,
                    'maxOutputTokens' => $options['max_output_tokens'] ?? (($options['is_vr'] ?? false) ? 320 : 2048),
                ]
            ]);

            Log::debug('Gemini Response Status: ' . $response->status());
            
            if ($response->successful()) {
                $data = $response->json();
                return $data['candidates'][0]['content']['parts'][0]['text'] ?? null;
            }

            Log::error('Gemini API Error Body: ' . $response->body());
            return null;

        } catch (\Exception $e) {
            Log::error('Gemini Service Exception: ' . $e->getMessage());
            return null;
        }
    }

    public function embeddingModel(): string
    {
        return $this->embeddingModel;
    }

    /**
     * Generate an embedding vector for retrieval.
     *
     * @return array<int, float>|null
     */
    public function generateEmbedding(string $text, string $type = 'query', ?string $title = null): ?array
    {
        if (empty($this->apiKey)) {
            Log::warning('Gemini API Key is missing from ENV/Config.');
            return null;
        }

        $content = $this->formatEmbeddingContent($text, $type, $title);
        $url = "https://generativelanguage.googleapis.com/v1beta/models/{$this->embeddingModel}:embedContent";

        try {
            $response = Http::withHeaders([
                'x-goog-api-key' => $this->apiKey,
            ])->post($url, [
                'model' => "models/{$this->embeddingModel}",
                'content' => [
                    'parts' => [
                        ['text' => $content],
                    ],
                ],
                'output_dimensionality' => $this->embeddingDimensions,
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $values = $data['embedding']['values']
                    ?? $data['embeddings'][0]['values']
                    ?? null;

                if (is_array($values)) {
                    return array_map('floatval', $values);
                }
            }

            Log::error('Gemini Embedding API Error Body: ' . $response->body());
            return null;
        } catch (\Exception $e) {
            Log::error('Gemini Embedding Service Exception: ' . $e->getMessage());
            return null;
        }
    }

    private function formatEmbeddingContent(string $text, string $type, ?string $title = null): string
    {
        $text = trim($text);

        return match ($type) {
            'document' => 'title: ' . ($title ? trim($title) : 'none') . ' | text: ' . $text,
            default => 'task: question answering | query: ' . $text,
        };
    }
}
