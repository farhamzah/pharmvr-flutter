<?php

namespace Tests\Feature\Admin;

use App\Models\QuestionBankItem;
use App\Models\TrainingModule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

class QuestionBankWebAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_manage_questions_from_the_module_page(): void
    {
        $module = TrainingModule::factory()->create();
        $page = route('admin.assessments.show', $module);
        $bank = route('admin.assessments.questions.index', $module);
        $this->signInAsContentAdmin();

        $this->get($bank)->assertRedirect($page);
        $this->get($page)->assertOk()->assertSee('Tambah soal');

        $this->post($bank, $this->questionData())->assertRedirect($page);
        $question = $module->questionBankItems()->sole();
        $this->assertSame('B', $question->options()->where('is_correct', true)->sole()->option_key);

        $item = route('admin.assessments.questions.update', [$module, $question]);
        $this->get($page)->assertOk()->assertSee('Pertanyaan contoh')->assertSee('Edit soal');
        $this->put($item, array_replace($this->questionData(), [
            'question_text' => 'Pertanyaan direvisi',
            'correct_option' => 'D',
            'usage_scope' => 'posttest',
            'is_active' => '0',
        ]))->assertRedirect($page);

        $question->refresh();
        $this->assertFalse($question->is_active);
        $this->assertSame('posttest', $question->usage_scope->value);
        $this->assertSame('D', $question->options()->where('is_correct', true)->sole()->option_key);
        $this->get($page)->assertOk()->assertSee('Pertanyaan direvisi');

        $this->delete($item)->assertRedirect($page);
        $this->assertModelMissing($question);
        $this->assertDatabaseMissing('question_bank_options', ['question_bank_item_id' => $question->id]);
    }

    public function test_invalid_answers_are_rejected_without_losing_form_input(): void
    {
        $module = TrainingModule::factory()->create();
        $page = route('admin.assessments.show', $module);
        $bank = route('admin.assessments.questions.store', $module);
        $this->signInAsContentAdmin();

        $this->from($page)->post($bank, array_replace($this->questionData(), [
            '_question_form' => 'create-question',
            'options' => ['A' => 'Satu', 'C' => 'Tiga', 'D' => 'Empat', 'E' => 'Lima'],
        ]))->assertRedirect($page)->assertSessionHasErrors('options');
        $this->assertDatabaseCount('question_bank_items', 0);
        $this->get($page)->assertOk()
            ->assertSee('open: true, correctOption: \'B\'', false)
            ->assertSee('Pertanyaan contoh');

        $this->post($bank, $this->questionData())->assertRedirect($page);
        $question = $module->questionBankItems()->sole();
        $item = route('admin.assessments.questions.update', [$module, $question]);

        $this->from($page)->put($item, ['options' => $this->questionData()['options']])
            ->assertRedirect($page)->assertSessionHasErrors('correct_option');
        $this->assertSame('B', $question->options()->where('is_correct', true)->sole()->option_key);
    }

    public function test_questions_are_limited_to_their_module_and_content_admins(): void
    {
        $module = TrainingModule::factory()->create();
        $otherModule = TrainingModule::factory()->create();
        $this->signInAsContentAdmin();
        $this->post(route('admin.assessments.questions.store', $module), $this->questionData());
        $question = $module->questionBankItems()->sole();
        $wrongItem = route('admin.assessments.questions.update', [$otherModule, $question]);

        $this->put($wrongItem, $this->questionData())->assertNotFound();
        $this->delete($wrongItem)->assertNotFound();

        $student = User::factory()->create(['role' => User::ROLE_STUDENT, 'status' => User::STATUS_ACTIVE]);
        $this->actingAs($student)->postJson(route('admin.assessments.questions.store', $module), $this->questionData())
            ->assertForbidden();
        $this->assertDatabaseCount('question_bank_items', 1);
        $this->assertModelExists($question);
    }

    private function signInAsContentAdmin(): void
    {
        Gate::define('manage-content', static fn (User $user) => $user->isAdmin());
        $this->actingAs(User::factory()->create(['role' => User::ROLE_ADMIN, 'status' => User::STATUS_ACTIVE]));
    }

    private function questionData(): array
    {
        return [
            'question_text' => 'Pertanyaan contoh',
            'usage_scope' => 'pretest',
            'explanation' => 'Pembahasan contoh',
            'is_active' => '1',
            'options' => ['A' => 'Satu', 'B' => 'Dua', 'C' => 'Tiga', 'D' => 'Empat'],
            'correct_option' => 'B',
        ];
    }
}
