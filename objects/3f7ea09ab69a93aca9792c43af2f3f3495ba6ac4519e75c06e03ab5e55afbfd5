<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TrainingModule;
use App\Models\QuestionBankItem;
use App\Http\Requests\Admin\StoreQuestionBankItemRequest;
use App\Http\Requests\Admin\UpdateQuestionBankItemRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class QuestionBankController extends Controller
{
    /**
     * List questions by module.
     */
    public function index(TrainingModule $module)
    {
        return redirect()->route('admin.assessments.show', $module);
    }

    /**
     * Store a new question.
     */
    public function store(StoreQuestionBankItemRequest $request, TrainingModule $module)
    {
        return DB::transaction(function () use ($request, $module) {
            $question = $module->questionBankItems()->create([
                'question_text' => $request->question_text,
                'usage_scope' => $request->usage_scope,
                'difficulty' => $request->difficulty,
                'explanation' => $request->explanation,
                'is_active' => $request->boolean('is_active', true),
                'created_by' => Auth::id(),
            ]);

            foreach ($request->options as $key => $text) {
                $question->options()->create([
                    'option_key' => $key,
                    'option_text' => $text,
                    'is_correct' => $request->correct_option === $key,
                    'sort_order' => ord($key) - 64, // A=1, B=2...
                ]);
            }

            return redirect()->route('admin.assessments.show', $module)->with('success', __('Soal berhasil ditambahkan.'));
        });
    }

    /**
     * Update question.
     */
    public function update(UpdateQuestionBankItemRequest $request, TrainingModule $module, QuestionBankItem $question)
    {
        abort_unless((int) $question->module_id === (int) $module->getKey(), 404);

        return DB::transaction(function () use ($request, $module, $question) {
            $question->update($request->only(['question_text', 'usage_scope', 'difficulty', 'explanation', 'is_active']));

            if ($request->has('options')) {
                $question->options()->delete();
                foreach ($request->options as $key => $text) {
                    $question->options()->create([
                        'option_key' => $key,
                        'option_text' => $text,
                        'is_correct' => $request->correct_option === $key,
                        'sort_order' => ord($key) - 64,
                    ]);
                }
            }

            return redirect()->route('admin.assessments.show', $module)->with('success', __('Soal berhasil diperbarui.'));
        });
    }

    /**
     * Delete question.
     */
    public function destroy(TrainingModule $module, QuestionBankItem $question)
    {
        abort_unless((int) $question->module_id === (int) $module->getKey(), 404);

        $question->delete();
        return redirect()->route('admin.assessments.show', $module)->with('success', __('Soal berhasil dihapus.'));
    }
}
