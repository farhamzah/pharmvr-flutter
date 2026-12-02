<?php

namespace Tests\Feature\Api\V1;

use App\Models\Cohort;
use App\Models\User;
use App\Services\BatchTrainingWorkflow;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class BatchTrainingTest extends TestCase
{
    use RefreshDatabase;

    private const PATH = '/api/v1/batch-training';

    public function test_solo_requires_published_case_and_completes_through_shipping(): void
    {
        $student = $this->account(User::ROLE_STUDENT);
        $this->actingAs($student)->postJson(self::PATH.'/runs', ['case_code' => 'tablet-order-v1'])->assertConflict();
        $this->publish('tablet-order-v1', true);
        $run = $this->actingAs($student)->postJson(self::PATH.'/runs', ['case_code' => 'tablet-order-v1'])
            ->assertCreated()->assertJsonPath('data.mode', 'solo')->json('data.id');
        $this->publish('tablet-order-v1', false);
        $this->actingAs($student)->getJson(self::PATH)->assertJsonCount(0, 'data.cases')->assertJsonCount(1, 'data.runs');

        $this->send($student, $run, 'order', ['quantity' => 1000, 'due_date' => '2026-12-15'])->assertOk();
        $this->send($student, $run, 'plan', ['stock' => 700])->assertOk()->assertJsonPath('data.history.1.record.shortage', 300);
        $this->send($student, $run, 'produce')->assertConflict();
        $this->send($student, $run, 'purchase', ['reference' => 'PO-1', 'quantity' => 1])
            ->assertOk()->assertJsonPath('data.history.2.record.quantity', 300);
        $this->send($student, $run, 'receive_material', ['lot' => 'MAT-1'])->assertOk();
        $this->send($student, $run, 'clear_material')->assertOk();
        $this->send($student, $run, 'produce')->assertOk();
        $this->send($student, $run, 'test', ['result' => 'pass'])->assertOk();
        $this->send($student, $run, 'review')->assertOk();
        $this->send($student, $run, 'disposition', ['decision' => 'release', 'note' => 'Catatan sesuai'])->assertOk();
        $this->send($student, $run, 'ship', ['reference' => 'SHIP-1'])->assertConflict();
        $this->send($student, $run, 'receive_finished', ['location' => 'FG-A'])->assertOk();
        $this->send($student, $run, 'ship', ['reference' => 'SHIP-1'])->assertOk();
        $this->send($student, $run, 'close')->assertOk()->assertJsonPath('data.completed', true);
        $this->send($student, $run, 'close')->assertConflict();
    }

    public function test_team_shares_handoffs_and_parallel_tasks_and_holds_failed_batch(): void
    {
        $teacher = $this->account(User::ROLE_INSTRUCTOR);
        $first = $this->account(User::ROLE_STUDENT);
        $second = $this->account(User::ROLE_STUDENT);
        $outsider = $this->account(User::ROLE_STUDENT);
        $cohort = Cohort::create(['name' => 'Kelas tablet', 'status' => Cohort::STATUS_ACTIVE]);
        $cohort->instructors()->attach($teacher, ['role_in_cohort' => Cohort::MEMBER_ROLE_INSTRUCTOR]);
        $cohort->students()->attach([$first->id, $second->id], ['role_in_cohort' => Cohort::MEMBER_ROLE_STUDENT]);
        $roles = array_fill_keys(array_keys(BatchTrainingWorkflow::ROLES), $first->id);
        $roles['qa'] = $second->id;
        $roles['warehouse'] = $second->id;
        $this->publish('tablet-hold-v1', true);
        $request = ['case_code' => 'tablet-hold-v1', 'cohort_id' => $cohort->id, 'roles' => $roles, 'title' => 'Tim 1'];
        $management = '/teaching/batch-training';
        $this->actingAs($teacher)->getJson($management)->assertForbidden();
        $this->withSession(['teaching.password_signature' => hash_hmac('sha256', $teacher->getAuthPassword().':'.$teacher->role, (string) config('app.key'))])
            ->get($management."?cohort={$cohort->id}")
            ->assertOk()->assertSee($first->name)->assertSee($second->name)->assertDontSee($outsider->name);
        $this->postJson($management, ['roles' => array_replace($roles, ['qa' => $outsider->id])] + $request)
            ->assertUnprocessable();
        $location = $this->post($management, $request)->assertRedirect()->headers->get('Location');
        $run = basename($location);
        $otherRun = basename($this->post($management, ['title' => 'Tim 2'] + $request)
            ->assertRedirect()->headers->get('Location'));
        $this->actingAs($outsider)->getJson(self::PATH."/runs/{$run}")->assertNotFound();
        $this->send($second, $run, 'order', ['quantity' => 100, 'due_date' => '2026-12-15'])->assertForbidden();
        $this->send($first, $run, 'order', ['quantity' => 100, 'due_date' => '2026-12-15'])->assertOk();
        $this->send($first, $run, 'plan', ['stock' => 100])->assertOk();
        $this->send($first, $run, 'purchase', ['reference' => 'PO-NOT-NEEDED'])->assertConflict();
        $this->send($first, $run, 'produce')->assertOk();
        $this->actingAs($second)->getJson(self::PATH."/runs/{$run}")
            ->assertOk()->assertJsonPath('data.steps.6.can_submit', true)
            ->assertJsonPath('data.steps.8.can_submit', true)->assertJsonPath('data.steps.9.can_submit', false);
        $this->send($second, $run, 'review')->assertOk();
        $this->send($second, $run, 'receive_finished', ['location' => 'FG-Q'])->assertOk();
        $this->send($second, $run, 'disposition', ['decision' => 'release', 'note' => 'Terlalu awal'])->assertConflict();
        $this->send($first, $run, 'test', ['result' => 'pass'])->assertUnprocessable();
        $this->send($first, $run, 'test', ['result' => 'oos'])->assertOk();
        $this->send($second, $run, 'disposition', ['decision' => 'release', 'note' => 'Uji tidak sesuai'])->assertUnprocessable();
        $this->send($second, $run, 'disposition', ['decision' => 'hold', 'note' => 'Uji tidak sesuai'])->assertOk();
        $this->send($second, $run, 'ship', ['reference' => 'FORBIDDEN'])->assertConflict();
        $this->send($second, $run, 'investigate')->assertOk();
        $this->send($first, $run, 'close')->assertOk()->assertJsonPath('data.completed', true);
        $this->actingAs($teacher)->get($location)->assertOk()->assertSee('Proyek selesai')->assertSee($first->name)
            ->assertSee('Tidak diperlukan');
        $this->actingAs($first)->getJson(self::PATH."/runs/{$otherRun}")->assertOk()->assertJsonCount(0, 'data.history');

        $cohort->students()->detach($second);
        $this->actingAs($second)->getJson(self::PATH."/runs/{$run}")->assertNotFound();
    }

    public function test_guest_inactive_and_xr_credentials_have_no_access(): void
    {
        $this->getJson(self::PATH)->assertUnauthorized();
        $pending = User::factory()->create(['role' => User::ROLE_STUDENT, 'status' => User::STATUS_PENDING]);
        $this->actingAs($pending)->getJson(self::PATH)->assertForbidden();
        $student = $this->account(User::ROLE_STUDENT);
        $student->withAccessToken($student->createToken('webxr-session')->accessToken);
        $this->actingAs($student)->getJson(self::PATH)->assertForbidden();
        $this->actingAs($this->account(User::ROLE_STUDENT))->postJson('/admin/batch-training/cases/tablet-order-v1', ['active' => true])
            ->assertForbidden();
    }

    private function account(string $role): User
    {
        return User::factory()->create(['role' => $role, 'status' => User::STATUS_ACTIVE]);
    }

    private function publish(string $code, bool $active): void
    {
        Gate::define('manage-content', fn (User $user) => $user->isAdmin());
        $this->actingAs($this->account(User::ROLE_SUPER_ADMIN))
            ->post("/admin/batch-training/cases/{$code}", ['active' => $active])
            ->assertRedirect('/admin/batch-training');
    }

    private function send(User $actor, string $run, string $step, array $record = ['note' => 'Catatan latihan']): TestResponse
    {
        return $this->actingAs($actor)->postJson(self::PATH."/runs/{$run}/steps/{$step}", ['record' => $record]);
    }
}
