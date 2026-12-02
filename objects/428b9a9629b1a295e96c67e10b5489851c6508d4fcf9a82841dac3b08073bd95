<?php

return [
    /*
    |--------------------------------------------------------------------------
    | PharmAI Provider
    |--------------------------------------------------------------------------
    |
    | Use "mock" for local development and automated tests. Production should
    | use a real provider so user-facing answers are never silently simulated.
    |
    */
    'default_provider' => env('AI_PROVIDER', 'mock'),

    'quality' => [
        'minimum_manual_content_length' => env('AI_MIN_MANUAL_CONTENT_LENGTH', 80),
        'embedding_activation_threshold' => env('AI_EMBEDDING_ACTIVATION_THRESHOLD', 0.8),
        'require_embeddings_for_active' => env('AI_REQUIRE_EMBEDDINGS_FOR_ACTIVE', false),
    ],

    'providers' => [
        'gemini' => [
            'api_key' => env('GEMINI_API_KEY'),
            'model' => env('GEMINI_MODEL', 'gemini-flash-latest'),
            'embedding_model' => env('GEMINI_EMBEDDING_MODEL', 'gemini-embedding-2'),
            'embedding_dimensions' => env('GEMINI_EMBEDDING_DIMENSIONS', 768),
        ],

        'openai' => [
            'api_key' => env('OPENAI_API_KEY'),
            'model' => env('OPENAI_MODEL', 'gpt-4o-mini'),
            'base_url' => env('OPENAI_BASE_URL', 'https://api.openai.com/v1'),
        ],

        'mock' => [
            'enabled' => env('AI_MOCK_ENABLED', true),
        ],
    ],
];
