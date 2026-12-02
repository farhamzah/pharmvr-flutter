<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\BatchTrainingProjects;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;

class BatchTrainingController extends Controller
{
    use ApiResponse;

    public function __construct(private BatchTrainingProjects $projects) {}

    public function index(Request $request): JsonResponse
    {
        $actor = $this->actor($request);
        $runs = $this->projects->visibleRuns($actor)
            ->orderByDesc('runs.created_at')->orderBy('runs.id')->simplePaginate(24);

        return $this->successResponse([
            'cases' => $this->projects->cases()->get()->map(fn ($case) => [
                'code' => $case->code, 'title' => $case->title,
            ]),
            'runs' => $runs->getCollection()->map($this->projects->summary(...)),
            'has_more' => $runs->hasMorePages(),
        ])->header('Cache-Control', 'no-store, private');
    }

    public function start(Request $request): JsonResponse
    {
        $actor = $this->actor($request);
        $data = $request->validate([
            'case_code' => ['required', 'string', 'max:48'],
        ]);

        return $this->successResponse($this->projects->start($actor, $data['case_code']), 'Proyek dibuat.', 201)
            ->header('Cache-Control', 'no-store, private');
    }

    public function show(Request $request, string $run): JsonResponse
    {
        return $this->successResponse($this->projects->detail($this->actor($request), $run))
            ->header('Cache-Control', 'no-store, private');
    }

    public function submit(Request $request, string $run, string $step): JsonResponse
    {
        $actor = $this->actor($request);
        $data = $request->validate(['record' => ['required', 'array']]);

        return $this->successResponse($this->projects->submit($actor, $run, $step, $data['record']))
            ->header('Cache-Control', 'no-store, private');
    }

    private function actor(Request $request): User
    {
        $actor = $request->user();
        abort_unless($actor instanceof User && $actor->isActive() && $actor->isStudent(), 403);
        $token = $actor->currentAccessToken();
        abort_if($token instanceof PersonalAccessToken && str_starts_with($token->name, 'webxr'), 403);

        return $actor;
    }
}
