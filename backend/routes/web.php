<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
 * O site é uma página única (public/index.html). Qualquer endereço que não
 * seja da API nem um arquivo existente devolve essa página, e o JavaScript
 * decide qual tela mostrar (/, /sobre, /entrar, /redefinir-senha...).
 */
Route::fallback(function (Request $request) {
    abort_if($request->is('api/*'), 404);

    return response()->file(public_path('index.html'), [
        'Content-Type' => 'text/html; charset=utf-8',
        'Cache-Control' => 'no-cache',
    ]);
});
