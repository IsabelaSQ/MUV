<?php

/*
 * Ponto de entrada da função PHP na Vercel (runtime vercel-php).
 * Todas as rotas /api/* chegam aqui e são entregues ao Laravel.
 *
 * O runtime informa SCRIPT_NAME=/api/index.php. Com isso o Laravel trataria
 * "/api" como pasta base e veria "/api/auth/me" como "/auth/me", caindo na
 * rota do site. Apontamos o script para public/index.php, como num servidor comum.
 */

$_SERVER['SCRIPT_FILENAME'] = __DIR__.'/../public/index.php';
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

require __DIR__.'/../public/index.php';
