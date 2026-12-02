<?php

namespace App\Services;

use App\Models\Cohort;
use App\Models\User;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use stdClass;

class BatchTrainingProjects
{
    public function __construct(
        private InstructorScopeService $scope,
        private BatchTrainingWorkflow $workflow,
    ) {}

    public function cases(bool $includeInactive = false): Builder
    {
        return DB::table('batch_training_cases')->orderBy('title')
            ->when(! $includeInactive, fn (Builder $query) => $query->where('active', true));
    }

    public function publish(string $code, bool $active): void
    {
        $case = DB::table('batch_training_cases')->where('code', $code);
        abort_unless($case->exists(), 404);
        $case->update(['active' => $active]);
    }

    public function visibleRuns(User $actor): Builder
    {
        $runs = DB::table('batch_training_runs as runs')
            ->join('batch_training_cases as cases', 'cases.code', '=', 'runs.case_code')
            ->select('runs.*', 'cases.title as case_title');

        if ($actor->isStudent()) {
            return $runs->where(function (Builder $query) use ($actor) {
                $query->where(fn (Builder $solo) => $solo->where('runs.mode', 'solo')->where('runs.created_by', $actor->id))
                    ->orWhere(function (Builder $team) use ($actor) {
                        $team->where('runs.mode', 'team')
                            ->whereExists(fn (Builder $roles) => $roles->from('batch_training_roles')
                                ->whereColumn('run_id', 'runs.id')->where('user_id', $actor->id))
                            ->whereExists(fn (Builder $membership) => $membership->from('cohort_user')
                                ->whereColumn('cohort_id', 'runs.cohort_id')->where('user_id', $actor->id)
                                ->where('role_in_cohort', Cohort::MEMBER_ROLE_STUDENT));
                    });
            });
        }

        abort_unless($actor->isInstructor(), 403);

        return $runs->where('runs.mode', 'team')->whereIn('runs.cohort_id', $this->scope->assignedCohortIds($actor));
    }

    public function cohorts(User $actor)
    {
        abort_unless($actor->isInstructor(), 403);

        return Cohort::query()->whereKey($this->scope->assignedCohortIds($actor)->all())
            ->where('status', Cohort::STATUS_ACTIVE)->orderBy('name');
    }

    public function roster(User $actor, int $cohortId)
    {
        return $this->cohorts($actor)->findOrFail($cohortId)->students()
            ->where('users.role', User::ROLE_STUDENT)->where('users.status', User::STATUS_ACTIVE)
            ->orderBy('users.name');
    }

    public function start(User $actor, string $code, ?string $title = null, ?int $cohort = null, array $roles = []): array
    {
        if ($cohort === null) {
            abort_unless($actor->isStudent(), 403);
        } else {
            $allowed = $this->roster($actor, $cohort)->pluck('users.id')->map(fn ($id) => (int) $id)->all();
            $users = array_map('intval', array_values($roles));
            if (array_diff_key(BatchTrainingWorkflow::ROLES, $roles)
                || array_diff_key($roles, BatchTrainingWorkflow::ROLES)
                || count(array_unique($users)) < 2
                || array_diff($users, $allowed)) {
                throw ValidationException::withMessages(['roles' => 'Isi setiap peran dengan mahasiswa aktif dari kelas ini. Satu tim memerlukan minimal dua mahasiswa.']);
            }
        }

        return DB::transaction(function () use ($actor, $code, $title, $cohort, $roles) {
            $case = DB::table('batch_training_cases')->where('code', $code)->lockForUpdate()->first();
            abort_if($case === null, 404);
            abort_unless((bool) $case->active, 409, 'Skenario sudah dinonaktifkan.');

            $id = (string) Str::uuid();
            DB::table('batch_training_runs')->insert([
                'id' => $id,
                'case_code' => $code,
                'title' => $title ?? $case->title,
                'mode' => $cohort === null ? 'solo' : 'team',
                'created_by' => $actor->id,
                'cohort_id' => $cohort,
                'created_at' => now(),
            ]);
            if ($cohort !== null) {
                DB::table('batch_training_roles')->insert(collect($roles)->map(
                    fn ($student, $role) => ['run_id' => $id, 'role' => $role, 'user_id' => (int) $student]
                )->values()->all());
            }

            return $this->summary($this->find($actor, $id));
        }, 3);
    }

    public function summary(stdClass $run): array
    {
        return [
            'id' => $run->id,
            'batch_reference' => 'SIM-'.strtoupper($run->id),
            'case_title' => $run->case_title,
            'title' => $run->title,
            'mode' => $run->mode,
        ];
    }

    public function detail(User $actor, string $id): array
    {
        $run = $this->find($actor, $id);
        $history = DB::table('batch_training_steps as steps')
            ->leftJoin('users', 'users.id', '=', 'steps.user_id')
            ->where('run_id', $id)->orderBy('steps.id')
            ->get(['step', 'record', 'submitted_at', 'users.name as actor'])
            ->map(fn ($event) => [
                'step' => $event->step, 'record' => json_decode($event->record, true, flags: JSON_THROW_ON_ERROR),
                'submitted_at' => $event->submitted_at, 'actor' => $event->actor,
            ]);
        $records = $history->mapWithKeys(fn ($event) => [$event['step'] => $event['record']])->all();
        $roles = $this->roles($actor, $run);

        return $this->summary($run) + [
            'roles' => array_values(array_intersect_key(BatchTrainingWorkflow::ROLES, array_flip($roles))),
            'steps' => $this->workflow->steps($run->case_code, $records, $roles),
            'history' => $history->all(),
            'completed' => array_key_exists('close', $records),
        ];
    }

    public function submit(User $actor, string $id, string $step, array $input): array
    {
        abort_unless($actor->isStudent(), 403);
        $this->find($actor, $id);
        $role = $this->workflow->role($step);

        DB::transaction(function () use ($actor, $id, $step, $input, $role) {
            DB::table('batch_training_runs')->where('id', $id)->lockForUpdate()->first();
            $run = $this->find($actor, $id);
            abort_unless(in_array($role, $this->roles($actor, $run), true), 403);
            $records = DB::table('batch_training_steps')->where('run_id', $id)->pluck('record', 'step')
                ->map(fn ($record) => json_decode($record, true, flags: JSON_THROW_ON_ERROR))->all();
            abort_unless($this->workflow->status($step, $records) === 'ready', 409, 'Tahap ini belum siap atau sudah diselesaikan.');
            $record = $this->workflow->record($step, $run->case_code, $input, $records);
            DB::table('batch_training_steps')->insert([
                'run_id' => $id, 'step' => $step, 'user_id' => $actor->id,
                'record' => json_encode($record, JSON_THROW_ON_ERROR), 'submitted_at' => now(),
            ]);
        }, 3);

        return $this->detail($actor, $id);
    }

    private function find(User $actor, string $id): stdClass
    {
        $run = $this->visibleRuns($actor)->where('runs.id', $id)->first();
        abort_if($run === null, 404);

        return $run;
    }

    private function roles(User $actor, stdClass $run): array
    {
        if (! $actor->isStudent()) {
            return [];
        }

        return $run->mode === 'solo' ? array_keys(BatchTrainingWorkflow::ROLES) : DB::table('batch_training_roles')
            ->where('run_id', $run->id)->where('user_id', $actor->id)->pluck('role')->all();
    }
}
