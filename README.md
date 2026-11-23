# MUV — Conexão que Move

Projeto acadêmico desenvolvido em PHP, Laravel 13, JavaScript, HTML e CSS.

## Estrutura

- `frontend/`: protótipo em HTML, CSS e JavaScript, separado em arquivos para manter a aparência e as interações existentes.
- `backend/`: aplicação Laravel 13, organizada em MVC e preparada para disponibilizar uma API JSON.
- `outputs/prototipo-muv-coach.html`: cópia original do protótipo, preservada como referência visual.
- `output/pdf/`: documentação visual já produzida para o projeto.
- `docs/`: decisões de arquitetura e convenções de colaboração.

## Rodar o protótipo

Na raiz do projeto, inicie um servidor estático local:

```powershell
php -S 127.0.0.1:5500 -t frontend
```

Abra `http://127.0.0.1:5500`. A interface ainda usa os dados demonstrativos do protótipo; ela não está conectada à API nem a um banco de dados.

## Preparar o backend local

Requisitos: PHP 8.3 ou mais recente, Composer e MySQL 8 local (por exemplo, via XAMPP).

No terminal, dentro da pasta `backend`:

```powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
```

Crie um banco local chamado `muv_coach` no MySQL e configure `DB_*` no arquivo `.env`. Depois rode:

```powershell
php artisan migrate
php artisan serve
```

A rota inicial da API ficará disponível em `http://127.0.0.1:8000/api/health`.

## Git em equipe

O repositório local foi inicializado na branch `main`. Cada pessoa deve criar uma branch para sua tarefa e integrar as mudanças depois de revisar o diff. Não enviar `.env`, senhas, documentos reais ou arquivos de dependências (`vendor`/`node_modules`) ao repositório.

Para compartilhar com a equipe, conectem este repositório a um remoto privado escolhido pelo grupo. O projeto não exige hospedagem paga.
