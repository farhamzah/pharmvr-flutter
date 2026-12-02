<?php

namespace App\Services\Ai\Providers;

use App\Services\Ai\Dto\AiResponse;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class OpenAiProvider implements AiProviderInterface
{
    protected string $apiKey;
    protected string $model;
    protected string $baseUrl;

    public function __construct(string $apiKey, string $model = 'gpt-4o-mini', string $baseUrl = 'https://api.openai.com/v1')
    {
        $this->apiKey = $apiKey;
        $this->model = $model;
        $this->baseUrl = rtrim($baseUrl, '/');
    }

    public function generateResponse(array $messages, array $options = []): AiResponse
    {
        $startedAt = microtime(true);
        $model = $options['model'] ?? $this->model;

        if (trim($this->apiKey) === '') {
            Log::warning('OpenAI API key is missing from ENV/Config.');

            return $this->unavailableResponse($model, $startedAt, 'missing_api_key');
        }

        try {
            $response = Http::withToken($this->apiKey)
                ->timeout((int) ($options['timeout'] ?? 45))
                ->post("{$this->baseUrl}/chat/completions", [
                    'model' => $model,
                    'messages' => $this->normalizeMessages($messages),
                    'temperature' => $options['temperature'] ?? 0.25,
                    'max_tokens' => $options['max_tokens'] ?? (($options['is_vr'] ?? false) ? 220 : 1200),
                ]);

            $latencyMs = (int) ((microtime(true) - $startedAt) * 1000);

            if (!$response->successful()) {
                Log::error('OpenAI API error body: ' . $response->body());

                return $this->unavailableResponse($model, $startedAt, 'api_error');
            }

            $data = $response->json();
            $content = trim((string) ($data['choices'][0]['message']['content'] ?? ''));

            if ($content === '') {
                return $this->unavailableResponse($model, $startedAt, 'empty_response');
            }

            return new AiResponse($content, 'assistant', [
                'provider' => 'openai',
                'model' => $model,
                'latency' => $latencyMs,
                'provider_status' => 'ok',
                'tokens' => [
                    'prompt' => $data['usage']['prompt_tokens'] ?? null,
                    'completion' => $data['usage']['completion_tokens'] ?? null,
                    'total' => $data['usage']['total_tokens'] ?? null,
                ],
            ]);
        } catch (\Throwable $e) {
            Log::error('OpenAI provider exception: ' . $e->getMessage());

            return $this->unavailableResponse($model, $startedAt, 'exception');
        }
    }

    private function normalizeMessages(array $messages): array
    {
        return collect($messages)
            ->map(fn (array $message) => [
                'role' => in_array($message['role'] ?? 'user', ['system', 'user', 'assistant'], true)
                    ? $message['role']
                    : 'user',
                'content' => (string) ($message['content'] ?? ''),
            ])
            ->values()
            ->all();
    }

    private function unavailableResponse(string $model, float $startedAt, string $reason): AiResponse
    {
        return new AiResponse(
            'PharmAI belum bisa menghubungi model AI saat ini. Coba lagi beberapa saat lagi atau hubungi admin.',
            'assistant',
            [
                'provider' => 'openai',
                'model' => $model,
                'latency' => (int) ((microtime(true) - $startedAt) * 1000),
                'provider_status' => 'unavailable',
                'provider_error' => $reason,
            ]
        );
    }
}
