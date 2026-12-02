<?php

namespace App\Services\Ai\Providers;

use App\Services\Ai\Dto\AiResponse;
use App\Services\Ai\GeminiService;

class GeminiProvider implements AiProviderInterface
{
    public function __construct(
        private GeminiService $geminiService,
        private string $model = 'gemini-flash-latest'
    ) {
    }

    public function generateResponse(array $messages, array $options = []): AiResponse
    {
        $startedAt = microtime(true);
        $prompt = $this->messagesToPrompt($messages);
        $response = $this->geminiService->generateResponse(
            $prompt,
            $options['model'] ?? $this->model,
            $options
        );
        $latencyMs = (int) ((microtime(true) - $startedAt) * 1000);

        if ($response === null) {
            return new AiResponse(
                'PharmAI belum bisa menghubungi model AI saat ini. Coba lagi beberapa saat lagi atau hubungi admin.',
                'assistant',
                [
                    'provider' => 'gemini',
                    'model' => $options['model'] ?? $this->model,
                    'latency' => $latencyMs,
                    'provider_status' => 'unavailable',
                ]
            );
        }

        return new AiResponse(
            $response,
            'assistant',
            [
                'provider' => 'gemini',
                'model' => $options['model'] ?? $this->model,
                'latency' => $latencyMs,
                'provider_status' => 'ok',
            ]
        );
    }

    private function messagesToPrompt(array $messages): string
    {
        return collect($messages)
            ->map(function (array $message) {
                $role = strtoupper((string) ($message['role'] ?? 'user'));
                $content = trim((string) ($message['content'] ?? ''));

                return "{$role}:\n{$content}";
            })
            ->implode("\n\n");
    }
}
