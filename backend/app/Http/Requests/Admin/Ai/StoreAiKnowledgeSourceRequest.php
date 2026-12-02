<?php

namespace App\Http\Requests\Admin\Ai;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;
use App\Enums\SourceType;
use App\Enums\TrustLevel;

class StoreAiKnowledgeSourceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Use policy or admin check here
    }

    public function rules(): array
    {
        $minManualLength = (int) config('ai.quality.minimum_manual_content_length', 80);

        return [
            'title' => 'required|string|max:255|unique:ai_knowledge_sources,title',
            'module_id' => 'nullable|exists:training_modules,id',
            'source_type' => ['required', new Enum(SourceType::class)],
            'trust_level' => ['nullable', new Enum(TrustLevel::class)],
            'description' => 'nullable|string|max:5000',
            'category' => 'nullable|string|max:120',
            'topic' => 'nullable|string|max:180',
            'author' => 'nullable|string|max:180',
            'publisher' => 'nullable|string|max:180',
            'publication_year' => 'nullable|integer',
            'language' => 'nullable|string|max:10',
            'url' => 'required_if:source_type,web|nullable|url',
            'content' => "required_if:source_type,manual|nullable|string|min:{$minManualLength}",
            'file' => 'required_if:source_type,pdf,docx,txt,md|file|mimes:pdf,docx,txt,md|max:51200',
        ];
    }
}
