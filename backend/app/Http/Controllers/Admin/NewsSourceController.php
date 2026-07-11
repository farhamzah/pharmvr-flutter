<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\NewsSource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Str;

class NewsSourceController extends Controller
{
    public function index()
    {
        $sources = NewsSource::withCount([
            'articles',
            'articles as pending_articles_count' => fn ($query) => $query->where('is_active', false),
        ])->latest()->get();
        return view('admin.news_sources.index', compact('sources'));
    }

    public function create()
    {
        return view('admin.news_sources.create');
    }

    public function store(Request $request)
    {
        $data = $this->validatedSourceData($request);
        NewsSource::create($data);

        return redirect()
            ->route('admin.news-sources.index')
            ->with('success', 'External news source connected.');
    }

    public function edit(NewsSource $newsSource)
    {
        return view('admin.news_sources.edit', compact('newsSource'));
    }

    public function update(Request $request, NewsSource $newsSource)
    {
        $data = $this->validatedSourceData($request, $newsSource);
        $newsSource->update($data);

        return redirect()
            ->route('admin.news-sources.index')
            ->with('success', 'External news source updated.');
    }

    public function toggleActive(NewsSource $newsSource)
    {
        $newsSource->update(['is_active' => !$newsSource->is_active]);
        return redirect()->back()->with('success', 'Source status updated successfully.');
    }

    public function sync(NewsSource $newsSource)
    {
        Artisan::call('news:sync', ['--source' => $newsSource->slug, '--force' => true]);
        return redirect()->back()->with('success', 'Manual sync triggered. ' . Artisan::output());
    }

    public function destroy(NewsSource $newsSource)
    {
        $newsSource->delete();
        return redirect()
            ->route('admin.news-sources.index')
            ->with('success', 'External news source removed.');
    }

    private function validatedSourceData(Request $request, ?NewsSource $source = null): array
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'feed_type' => ['required', 'in:rss,google_news'],
            'feed_url' => ['nullable', 'url', 'max:500'],
            'google_query' => ['nullable', 'string', 'max:200'],
            'website_url' => ['nullable', 'url', 'max:500'],
            'logo_url' => ['nullable', 'url', 'max:500'],
            'min_relevance_score' => ['required', 'integer', 'min:0', 'max:100'],
            'sync_interval_hours' => ['required', 'integer', 'min:1', 'max:168'],
            'is_active' => ['sometimes', 'boolean'],
            'auto_publish' => ['sometimes', 'boolean'],
        ]);

        $feedType = $validated['feed_type'];
        if ($feedType === 'google_news') {
            $query = trim((string) ($validated['google_query'] ?? ''));
            if ($query === '') {
                return back()->withInput()->withErrors([
                    'google_query' => 'Google News query wajib diisi.',
                ])->throwResponse();
            }

            $encoded = rawurlencode($query);
            $validated['feed_url'] = "https://news.google.com/rss/search?q={$encoded}&hl=id&gl=ID&ceid=ID:id";
            $validated['website_url'] = $validated['website_url'] ?? "https://news.google.com/search?q={$encoded}";
        } elseif (empty($validated['feed_url'])) {
            return back()->withInput()->withErrors([
                'feed_url' => 'RSS feed URL wajib diisi.',
            ])->throwResponse();
        } else {
            $validated['website_url'] = $validated['website_url'] ?? $this->defaultWebsiteUrl($validated['feed_url']);
        }

        unset($validated['google_query']);

        $slug = Str::slug($validated['name']) ?: 'source';
        $baseSlug = $slug;
        $counter = 1;
        while (
            NewsSource::where('slug', $slug)
                ->when($source, fn ($query) => $query->where('id', '!=', $source->id))
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return [
            ...$validated,
            'slug' => $slug,
            'feed_type' => $feedType,
            'is_active' => $request->boolean('is_active'),
            'auto_publish' => $request->boolean('auto_publish'),
        ];
    }

    private function defaultWebsiteUrl(string $feedUrl): string
    {
        $parts = parse_url($feedUrl);

        if (empty($parts['host'])) {
            return $feedUrl;
        }

        $scheme = $parts['scheme'] ?? 'https';
        $port = isset($parts['port']) ? ":{$parts['port']}" : '';

        return "{$scheme}://{$parts['host']}{$port}";
    }
}
