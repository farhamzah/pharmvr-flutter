<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\BatchTrainingProjects;
use App\Services\BatchTrainingWorkflow;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class BatchTrainingManagementController extends Controller
{
    public function __construct(private BatchTrainingProjects $projects) {}

    public function catalog(Request $request): Response
    {
        $this->admin($request);

        return response()->view('batch-training.catalog', ['cases' => $this->projects->cases(true)->get()])
            ->header('Cache-Control', 'no-store, private');
    }

    public function publish(Request $request, string $code): RedirectResponse
    {
        $this->admin($request);
        $data = $request->validate(['active' => ['required', 'boolean']]);
        $this->projects->publish($code, (bool) $data['active']);

        return redirect()->route('admin.batch-training.index')->with('status', 'Status skenario tersimpan.');
    }

    public function teaching(Request $request): Response
    {
        $actor = $this->instructor($request);
        $data = $request->validate(['cohort' => ['nullable', 'integer', 'min:1']]);
        $cohort = isset($data['cohort']) ? (int) $data['cohort'] : null;

        return response()->view('batch-training.teaching', $this->teachingLayout($actor) + [
            'cohorts' => $this->projects->cohorts($actor)->get(),
            'cohort' => $cohort,
            'students' => $cohort === null ? collect() : $this->projects->roster($actor, $cohort)->get(['users.id', 'users.name']),
            'cases' => $this->projects->cases()->get(),
            'roles' => BatchTrainingWorkflow::ROLES,
            'runs' => $this->projects->visibleRuns($actor)->latest('runs.created_at')->simplePaginate(24)->withQueryString(),
        ])->header('Cache-Control', 'no-store, private');
    }

    public function assign(Request $request): RedirectResponse
    {
        $actor = $this->instructor($request);
        $data = $request->validate([
            'case_code' => ['required', 'string', 'max:48'],
            'title' => ['nullable', 'string', 'max:100'],
            'cohort_id' => ['required', 'integer', 'min:1'],
            'roles' => ['required', 'array'],
            'roles.*' => ['required', 'integer', 'min:1'],
        ]);
        $run = $this->projects->start($actor, $data['case_code'], $data['title'] ?? null, (int) $data['cohort_id'], $data['roles']);

        return redirect()->route('teaching.batch-training.show', ['run' => $run['id']])
            ->with('status', 'Proyek beregu ditugaskan. Mahasiswa dapat membukanya dari menu Proyek.');
    }

    public function show(Request $request, string $run): Response
    {
        $actor = $this->instructor($request);

        return response()->view('batch-training.detail', $this->teachingLayout($actor) + ['run' => $this->projects->detail($actor, $run)])
            ->header('Cache-Control', 'no-store, private');
    }

    private function teachingLayout(User $actor): array
    {
        return [
            'layout' => view()->exists('teaching.layout') ? 'teaching.layout' : 'batch-training.layout',
            'pageTitle' => 'Proyek produksi tablet',
            'topLabel' => 'Ruang Dosen',
            'activePage' => 'batch-training',
            'actor' => $actor,
        ];
    }

    private function admin(Request $request): void
    {
        $actor = $request->user()?->fresh();
        abort_unless($actor instanceof User && $actor->isActive() && $actor->isAdmin() && $actor->can('manage-content'), 403);
    }

    private function instructor(Request $request): User
    {
        $actor = $request->user()?->fresh();
        abort_unless($actor instanceof User && $actor->isActive() && $actor->isInstructor(), 403);
        $signature = hash_hmac('sha256', $actor->getAuthPassword().':'.$actor->role, (string) config('app.key'));
        abort_unless($request->hasSession() && hash_equals($signature, (string) $request->session()->get('teaching.password_signature')), 403);

        return $actor;
    }
}
