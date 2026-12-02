<?php

namespace Tests\Feature\Database;

use App\Enums\AssessmentType;
use App\Enums\QuestionUsageScope;
use App\Models\Assessment;
use App\Models\QuestionBankItem;
use App\Models\TrainingModule;
use Database\Seeders\ProductionPathQuestionBankExpansionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductionPathQuestionBankExpansionSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_seeds_large_pretest_and_posttest_question_banks_for_each_module(): void
    {
        $this->seed(ProductionPathQuestionBankExpansionSeeder::class);
        $this->seed(ProductionPathQuestionBankExpansionSeeder::class);

        foreach (ProductionPathQuestionBankExpansionSeeder::MODULE_SLUGS as $slug) {
            $module = TrainingModule::where('slug', $slug)->first();

            $this->assertNotNull($module, "Module {$slug} was not seeded.");

            $pretest = Assessment::where('module_id', $module->id)
                ->where('type', AssessmentType::PRETEST->value)
                ->first();
            $posttest = Assessment::where('module_id', $module->id)
                ->where('type', AssessmentType::POSTTEST->value)
                ->first();

            $this->assertSame(10, $pretest?->number_of_questions_to_take, "Pre-test question count for {$slug} is invalid.");
            $this->assertSame(10, $posttest?->number_of_questions_to_take, "Post-test question count for {$slug} is invalid.");

            $pretestQuestions = QuestionBankItem::where('module_id', $module->id)
                ->where('usage_scope', QuestionUsageScope::PRETEST->value)
                ->with('options')
                ->get();
            $posttestQuestions = QuestionBankItem::where('module_id', $module->id)
                ->where('usage_scope', QuestionUsageScope::POSTTEST->value)
                ->with('options')
                ->get();

            $this->assertCount(15, $pretestQuestions, "Pre-test bank for {$slug} should stay idempotent.");
            $this->assertCount(15, $posttestQuestions, "Post-test bank for {$slug} should stay idempotent.");

            foreach ($pretestQuestions->merge($posttestQuestions) as $question) {
                $this->assertCount(4, $question->options, "Question {$question->id} should have 4 options.");
                $this->assertSame(1, $question->options->where('is_correct', true)->count(), "Question {$question->id} should have exactly 1 correct option.");
            }
        }
    }
}
