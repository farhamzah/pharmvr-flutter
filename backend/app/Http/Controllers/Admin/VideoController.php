<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\AiKnowledgeSource;
use App\Models\EducationContent;
use App\Models\TrainingModule;
use App\Services\Ai\EducationVideoKnowledgeSyncService;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;

class VideoController extends Controller
{
    public function __construct(private EducationVideoKnowledgeSyncService $knowledgeSyncService)
    {
    }

    /**
     * Display a listing of video resources.
     */
    public function index(Request $request)
    {
        $query = $this->videoQuery()->with('trainingModule');

        if ($request->filled('search')) {
            $search = $request->string('search')->toString();
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%")
                    ->orWhere('related_topic', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('video_id', 'like', "%{$search}%");
            });
        }

        if ($request->filled('module_id')) {
            $query->where('training_module_id', $request->integer('module_id'));
        }

        if ($request->filled('status')) {
            $query->where('is_active', $request->query('status') === 'published');
        }

        $statsBase = $this->videoQuery();
        $stats = [
            'total' => (clone $statsBase)->count(),
            'active' => (clone $statsBase)->where('is_active', true)->count(),
            'draft' => (clone $statsBase)->where('is_active', false)->count(),
            'duration' => (clone $statsBase)->sum('duration_minutes'),
            'rag_ready' => AiKnowledgeSource::where('slug', 'like', 'education-video-%')
                ->where('is_active', true)
                ->where('status', 'active')
                ->count(),
        ];

        $videos = $query
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $modules = TrainingModule::orderBy('title')->get();
        $knowledgeSources = AiKnowledgeSource::whereIn(
            'slug',
            $videos->getCollection()->map(fn (EducationContent $video) => "education-video-{$video->id}")
        )
            ->withCount('chunks')
            ->get()
            ->keyBy('slug');

        return view('admin.videos.index', compact('videos', 'modules', 'stats', 'knowledgeSources'));
    }

    /**
     * Show form to create new video.
     */
    public function create()
    {
        $modules = TrainingModule::orderBy('title')->get();
        return view('admin.videos.create', compact('modules'));
    }

    /**
     * Store a newly created video.
     */
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'training_module_id' => 'required|exists:training_modules,id',
            'category' => 'required|string',
            'level' => 'required|in:Beginner,Intermediate,Advanced',
            'description' => 'required|string',
            'related_topic' => 'nullable|string|max:255',
            'video_url' => 'required|url',
            'duration_minutes' => 'nullable|integer',
            'is_active' => 'required|boolean',
        ]);

        $videoData = $this->getYouTubeMetadata($request->video_url);

        $data = $request->except(['video_url']);
        $data['type'] = 'video';
        $data['code'] = 'EDU-VID-' . strtoupper(Str::random(5));
        $data['slug'] = Str::slug($request->title) . '-' . Str::random(4);
        $data['video_id'] = $videoData['id'];
        $data['platform'] = 'youtube';
        
        if (!$request->filled('thumbnail_url')) {
            $data['thumbnail_url'] = $videoData['thumbnail'];
        }
        
        if (!$request->filled('duration_minutes')) {
            $data['duration_minutes'] = $videoData['duration'];
        }

        $video = EducationContent::create($data);
        $this->knowledgeSyncService->sync($video, $request->user()?->id);

        return redirect()->route('admin.videos.index')->with('success', 'Video content has been added successfully.');
    }

    /**
     * Show form to edit video.
     */
    public function edit(EducationContent $video)
    {
        $modules = TrainingModule::orderBy('title')->get();
        return view('admin.videos.edit', compact('video', 'modules'));
    }

    /**
     * Update existing video.
     */
    public function update(Request $request, EducationContent $video)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'training_module_id' => 'required|exists:training_modules,id',
            'category' => 'required|string',
            'level' => 'required|in:Beginner,Intermediate,Advanced',
            'description' => 'required|string',
            'related_topic' => 'nullable|string|max:255',
            'video_url' => 'required|url',
            'duration_minutes' => 'nullable|integer',
            'is_active' => 'required|boolean',
        ]);

        $data = $request->except(['video_url']);
        $data['type'] = 'video';
        $data['platform'] = 'youtube';
        
        if ($request->video_url !== "https://www.youtube.com/watch?v={$video->video_id}") {
            $videoData = $this->getYouTubeMetadata($request->video_url);
            $data['video_id'] = $videoData['id'];
            if (!$request->filled('thumbnail_url')) {
                $data['thumbnail_url'] = $videoData['thumbnail'];
            }
        }

        $video->update($data);
        $this->knowledgeSyncService->sync($video->fresh(), $request->user()?->id);

        return redirect()->route('admin.videos.index')->with('success', 'Video content updated.');
    }

    /**
     * Remove video.
     */
    public function destroy(EducationContent $video)
    {
        $this->knowledgeSyncService->remove($video);
        $video->delete();
        return redirect()->route('admin.videos.index')->with('success', 'Video content has been removed.');
    }

    /**
     * Toggle video status.
     */
    public function toggleStatus(EducationContent $video)
    {
        $video->update(['is_active' => !$video->is_active]);
        $this->knowledgeSyncService->sync($video->fresh(), request()->user()?->id);
        $status = $video->is_active ? 'published' : 'unpublished';
        return back()->with('success', "Video is now {$status}.");
    }

    public function syncKnowledge(Request $request, EducationContent $video)
    {
        $source = $this->knowledgeSyncService->sync($video->fresh(), $request->user()?->id);
        $chunks = $source?->chunks()->count() ?? 0;

        return back()->with('success', "AI knowledge source synced with {$chunks} chunk(s).");
    }

    /**
     * Helper to fetch YouTube metadata.
     */
    private function getYouTubeMetadata($url)
    {
        $id = $this->extractYouTubeVideoId($url);

        if (!$id) {
            throw ValidationException::withMessages([
                'video_url' => 'Please enter a valid YouTube video URL.',
            ]);
        }

        return [
            'id' => $id,
            'thumbnail' => "https://img.youtube.com/vi/{$id}/hqdefault.jpg",
            'duration' => 0,
            'title' => ''
        ];
    }

    private function extractYouTubeVideoId(string $url): ?string
    {
        $parts = parse_url($url);
        $host = strtolower($parts['host'] ?? '');
        $path = trim($parts['path'] ?? '', '/');
        $query = $parts['query'] ?? '';

        if (str_starts_with($host, 'www.')) {
            $host = substr($host, 4);
        }

        $id = null;

        if ($host === 'youtu.be') {
            $id = explode('/', $path)[0] ?? null;
        } elseif (in_array($host, ['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'], true)) {
            parse_str($query, $queryParams);

            if (!empty($queryParams['v'])) {
                $id = $queryParams['v'];
            } elseif (preg_match('#^(embed|shorts|live)/([^/?&]+)#', $path, $matches)) {
                $id = $matches[2];
            }
        }

        if (!is_string($id) || !preg_match('/^[A-Za-z0-9_-]{11}$/', $id)) {
            return null;
        }

        return $id;
    }

    private function videoQuery()
    {
        return EducationContent::whereRaw('LOWER(type) = ?', ['video']);
    }
}
