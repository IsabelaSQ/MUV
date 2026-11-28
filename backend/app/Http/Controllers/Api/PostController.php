<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PersonResource;
use App\Http\Resources\PostResource;
use App\Models\Media;
use App\Models\Post;
use App\Models\PostComment;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;

class PostController extends Controller
{
    /**
     * Prateleiras do Blog. "Do seu treinador" só existe quando o aluno tem acompanhamento.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $coaching = $user?->actsAsAthlete() ? $user->currentCoaching() : null;

        $popular = Post::query()->with('author')->orderByDesc('views')->take(9)->get();
        $recent = Post::query()->with('author')->whereNotNull('author_id')->latest()->take(9)->get();

        return response()->json([
            'popular' => PostResource::collection($popular),
            'recent' => PostResource::collection($recent),
            'my_coach' => $coaching ? [
                'coach' => new PersonResource($coaching->coach),
                'posts' => PostResource::collection($coaching->coach->posts()->with('author')->latest()->get()),
            ] : null,
            'mine' => $user?->actsAsCoach()
                ? PostResource::collection($user->posts()->with('author')->latest()->get())
                : [],
        ]);
    }

    public function show(Request $request, Post $post): JsonResponse
    {
        $post->increment('views');
        $post->load('author');
        $viewer = $request->user();

        $reactions = $post->reactions()->selectRaw('type, count(*) as total')->groupBy('type')->pluck('total', 'type');
        $myReaction = $viewer ? $post->reactions()->where('user_id', $viewer->id)->value('type') : null;

        return response()->json([
            'post' => (new PostResource($post))->toArray($request) + ['body' => $post->body],
            'reactions' => [
                'heart' => (int) ($reactions['heart'] ?? 0),
                'like' => (int) ($reactions['like'] ?? 0),
                'dislike' => (int) ($reactions['dislike'] ?? 0),
                'mine' => $myReaction,
            ],
            'comments' => $post->comments_enabled ? $this->commentTree($post, $viewer) : [],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $author = $request->user();
        abort_unless($author->actsAsCoach(), 403, 'Apenas treinadores podem publicar.');

        $post = $author->posts()->create($this->validatedPost($request));

        return response()->json(['post' => new PostResource($post->load('author'))], 201);
    }

    public function update(Request $request, Post $post): JsonResponse
    {
        abort_unless($post->author_id === $request->user()->id, 404);

        $post->update($this->validatedPost($request));

        return response()->json(['post' => new PostResource($post->load('author'))]);
    }

    public function destroy(Request $request, Post $post): JsonResponse
    {
        abort_unless($post->author_id === $request->user()->id, 404);

        $post->delete();

        return response()->json(['message' => 'Publicação excluída.']);
    }

    public function uploadCover(Request $request): JsonResponse
    {
        abort_unless($request->user()->actsAsCoach(), 403);
        $request->validate(['photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072']]);

        $media = Media::storeUpload($request->file('photo'), 'post_cover', $request->user());

        return response()->json(['url' => $media->url()]);
    }

    public function react(Request $request, Post $post): JsonResponse
    {
        $validated = $request->validate(['type' => ['required', Rule::in(['heart', 'like', 'dislike'])]]);
        $user = $request->user();

        $existing = $post->reactions()->where('user_id', $user->id)->first();
        if ($existing && $existing->type === $validated['type']) {
            $existing->delete();
        } else {
            $post->reactions()->updateOrCreate(['user_id' => $user->id], ['type' => $validated['type']]);
        }

        $post->decrement('views');

        return $this->show($request, $post);
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedPost(Request $request): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'category' => ['nullable', 'string', 'max:60'],
            'body' => ['required', 'string', 'max:8000'],
            'cover_url' => ['nullable', 'string', 'max:255', 'regex:#^(/api/media/[0-9a-f-]+|https://images\.unsplash\.com/.+)$#'],
            'comments_enabled' => ['boolean'],
        ]);

        return [
            'title' => $validated['title'],
            'category' => $validated['category'] ?: 'Treinamento',
            'body' => $validated['body'],
            'excerpt' => str($validated['body'])->squish()->limit(140)->toString(),
            'cover_url' => $validated['cover_url'] ?? null,
            'comments_enabled' => $validated['comments_enabled'] ?? true,
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function commentTree(Post $post, ?User $viewer): array
    {
        $comments = $post->comments()->with(['user', 'votes'])->oldest()->get();
        $byParent = $comments->groupBy(fn (PostComment $comment): string => (string) ($comment->parent_id ?? 'root'));

        $build = function (Collection $items) use (&$build, $byParent, $viewer): array {
            return $items->map(fn (PostComment $comment): array => [
                'id' => $comment->id,
                'body' => $comment->body,
                'author' => new PersonResource($comment->user),
                'mine' => $viewer?->id === $comment->user_id,
                'edited' => $comment->edited_at !== null,
                'likes' => $comment->votes->where('value', 'like')->count(),
                'dislikes' => $comment->votes->where('value', 'dislike')->count(),
                'my_vote' => $viewer ? $comment->votes->firstWhere('user_id', $viewer->id)?->value : null,
                'replies' => $build($byParent->get((string) $comment->id, collect())),
                'created_at' => $comment->created_at?->toIso8601String(),
            ])->values()->all();
        };

        return $build($byParent->get('root', collect()));
    }
}
