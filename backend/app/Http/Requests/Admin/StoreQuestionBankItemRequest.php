<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Enums\QuestionUsageScope;
use Illuminate\Validation\Rules\Enum;

class StoreQuestionBankItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'question_text' => 'required|string',
            'usage_scope' => ['required', new Enum(QuestionUsageScope::class)],
            'difficulty' => 'nullable|string',
            'explanation' => 'nullable|string',
            'is_active' => 'boolean',
            'options' => 'required|array:A,B,C,D|size:4',
            'options.*' => 'required|string',
            'correct_option' => 'required|string|in:A,B,C,D',
        ];
    }

    public function messages(): array
    {
        return [
            'options.size' => __('Isi empat pilihan jawaban A–D.'),
            'correct_option.required' => __('Pilih satu jawaban benar.'),
        ];
    }
}
