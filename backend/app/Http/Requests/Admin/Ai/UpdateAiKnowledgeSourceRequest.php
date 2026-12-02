<?php

namespace App\Http\Requests\Admin\Ai;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;
use App\Enums\SourceType;
use App\Enums\TrustLevel;
use Illuminate\Validation\Rule;

class UpdateAiKnowledgeSourceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $sourceId = $this->route('source')?->id;
        $minManualLength = (int) config('ai.quality.minimum_manual_content_length', 80);

        return [
            'title' => [
                'sometimes',
                'string',
                'max:255',
                Rule::unique('ai_knowledge_sources', 'title')->ignore($sourceId),
            ],
            'module_id' => 'sometimes|nullable|exists:training_modules,id',
            'source_type' => ['sometimes', new Enum(SourceType::class)],
            'trust_level' => ['sometimes', new Enum(TrustLevel::class)],
            'description' => 'sometimes|nullable|string|max:5000',
            'category' => 'sometimes|nullable|string|max:120',
            'topic' => 'sometimes|nullable|string|max:180',
            'author' => 'sometimes|nullable|string|max:180',
            'publisher' => 'sometimes|nullable|string|max:180',
            'publication_year' => 'sometimes|nullable|integer',
            'language' => 'sometimes|nullable|string|max:10',
            'url' => 'sometimes|nullable|url',
            'content' => "sometimes|nullable|string|min:{$minManualLength}",
            'is_active' => 'sometimes|boolean',
            'file' => 'sometimes|file|mimes:pdf,docx,txt,md|max:51200',
        ];
    }
}
