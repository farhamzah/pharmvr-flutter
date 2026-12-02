<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Services\Ai\Providers\AiProviderInterface;
use App\Services\Ai\Providers\GeminiProvider;
use App\Services\Ai\Providers\MockAiProvider;
use App\Services\Ai\Providers\OpenAiProvider;
use App\Services\Ai\AiPromptBuilder;
use App\Services\Ai\AiChatService;
use App\Services\Ai\GeminiService;
use App\Services\Ai\AiRetrievalService;
use App\Services\Ai\VrAiGuideService;
use RuntimeException;

class AiServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        $this->app->singleton(AiProviderInterface::class, function ($app) {
            $provider = strtolower((string) config('ai.default_provider', 'mock'));

            if ($provider === 'mock' && $app->environment('production')) {
                throw new RuntimeException('AI_PROVIDER=mock is not allowed in production.');
            }

            return match ($provider) {
                'gemini' => new GeminiProvider(
                    $app->make(GeminiService::class),
                    (string) config('ai.providers.gemini.model', 'gemini-flash-latest')
                ),
                'openai' => new OpenAiProvider(
                    (string) config('ai.providers.openai.api_key', ''),
                    (string) config('ai.providers.openai.model', 'gpt-4o-mini'),
                    (string) config('ai.providers.openai.base_url', 'https://api.openai.com/v1')
                ),
                'mock' => new MockAiProvider(),
                default => throw new RuntimeException("Unsupported AI provider [{$provider}]."),
            };
        });

        $this->app->singleton(AiPromptBuilder::class, function ($app) {
            return new AiPromptBuilder();
        });

        $this->app->singleton(AiChatService::class, function ($app) {
            return new AiChatService(
                $app->make(AiProviderInterface::class),
                $app->make(AiPromptBuilder::class),
                $app->make(AiRetrievalService::class)
            );
        });

        $this->app->singleton(\App\Services\VrRuleService::class, function ($app) {
            return new \App\Services\VrRuleService();
        });

        $this->app->singleton(VrAiGuideService::class, function ($app) {
            return new VrAiGuideService(
                $app->make(AiProviderInterface::class),
                $app->make(AiPromptBuilder::class),
                $app->make(\App\Services\VrRuleService::class)
            );
        });
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        //
    }
}
