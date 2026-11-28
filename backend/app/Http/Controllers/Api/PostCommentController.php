<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Models\PostComment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PostCommentController extends Controller
{
    public function store(Request $request, Post $post): JsonResponse
    {
        abort_unless($post->comments_enabled, 422, 'Comentários desativados nesta publicação.');

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:500'],
            'parent_id' => ['nullable', 'integer', Rule::exists('post_comments', 'id')->where('post_id', $post->id)],
        ]);

        $post->comments()->create([
            'user_id' => $request->user()->id,
            'parent_id' => $validated['parent_id'] ?? null,
            'body' => $validated['body'],
        ]);

        return response()->json(['message' => 'Comentário publicado.'], 201);
    }

    public function update(Request $request, PostComment $comment): JsonResponse
    {
        abort_unless($comment->user_id === $request->user()->id, 403, 'Só quem escreveu pode editar este comentário.');

        $validated = $request->validate(['body' => ['required', 'string', 'max:500']]);
        $comment->update(['body' => $validated['body'], 'edited_at' => now()]);

        return response()->json(['message' => 'Comentário atualizado.']);
    }

    public function destroy(Request $request, PostComment $comment): JsonResponse
    {
        abort_unless($comment->user_id === $request->user()->id, 403, 'Só quem escreveu pode excluir este comentário.');

        $comment->delete();

        return response()->json(['message' => 'Comentário excluído.']);
    }

    public function vote(Request $request, PostComment $comment): JsonResponse
    {
        $validated = $request->validate(['value' => ['required', Rule::in(['like', 'dislike'])]]);
        $userId = $request->user()->id;

        $existing = $comment->votes()->where('user_id', $userId)->first();
        if ($existing && $existing->value === $validated['value']) {
            $existing->delete();
        } else {
            $comment->votes()->updateOrCreate(['user_id' => $userId], ['value' => $validated['value']]);
        }

        return response()->json(['message' => 'Voto registrado.']);
    }
}
