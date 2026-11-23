<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\JsonResponse;

class HealthController
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'app' => 'MUV Conexão que Move',
            'status' => 'ok',
        ]);
    }
}
