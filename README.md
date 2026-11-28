# MUV — Conexão que Move

Projeto acadêmico em PHP (Laravel 13), JavaScript, HTML e CSS. Conecta alunos a treinadores com credenciais verificadas: Match, conversas, propostas, pagamento (Mercado Pago), Blog e área financeira.

## Estrutura

- `backend/`: aplicação Laravel (API JSON) **e** o site.
  - `backend/public/index.html` + `backend/public/assets/`: o site (HTML, CSS e JavaScript puro), organizado por página em `assets/js/pages/`.
  - `backend/app/`: models, controllers da API, serviços de pagamento e e-mail.
  - `backend/vercel.json` e `backend/api/index.php`: configuração do deploy na Vercel.
- `outputs/prototipo-muv-coach.html`: protótipo original, preservado como referência visual.
- `output/pdf/`: documentação visual do projeto.
- `docs/`: decisões de arquitetura e convenções de colaboração.

## Rodar localmente

Requisitos: PHP 8.3+ e Composer. Dentro da pasta `backend`:

```powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
New-Item database/database.sqlite -ItemType File
php artisan migrate --seed
php artisan serve
```

Abra `http://127.0.0.1:8000`. Sem as chaves do Mercado Pago, os pagamentos ficam em **modo simulado**. Com `MAIL_MAILER=log`, o e-mail de redefinição de senha é gravado em `storage/logs/laravel.log`.

Testes automatizados: `php artisan test`.

## Contas de demonstração

Todas usam a senha `muv12345` (dados fictícios criados pelo `DemoSeeder`).

| Perfil | E-mail | O que mostra |
| --- | --- | --- |
| Aluno com treinador | `lucas@muv.test` | Treino do dia, conversa com a Marina, Pagamentos |
| Aluna nova | `julia@muv.test` | Perfil a completar, Match, contratar um treinador |
| Treinadora | `marina.costa@muv.test` | Solicitações, proposta, alunos, Financeiro, Blog |
| Treinador em análise | `henrique@muv.test` | Credencial aguardando aprovação |
| Administração | `admin@muv.test` | Aprovar ou recusar credenciais |

Os demais treinadores usam `nome.sobrenome@muv.test` (ex.: `carla.ribeiro@muv.test`).

## Deploy na Vercel

O site e a API ficam no mesmo projeto da Vercel, usando o runtime comunitário `vercel-php`.

1. **Banco MySQL na nuvem (gratuito):** crie um cluster no [TiDB Cloud Serverless](https://tidbcloud.com) (compatível com MySQL). Anote host, porta (4000), usuário, senha e crie o banco `muv_coach`.
2. **Criar as tabelas e os dados de demonstração** a partir do seu computador, apontando para o banco da nuvem (na pasta `backend`):
   ```powershell
   $env:DB_CONNECTION="mysql"; $env:DB_HOST="<host>"; $env:DB_PORT="4000"; $env:DB_DATABASE="muv_coach"; $env:DB_USERNAME="<usuario>"; $env:DB_PASSWORD="<senha>"; $env:MYSQL_ATTR_SSL_CA="<caminho do certificado>"
   php artisan migrate --seed --force
   ```
3. **Projeto na Vercel:** importe o repositório do GitHub e defina **Root Directory = `backend`** (Framework: Other).
4. **Variáveis de ambiente** (Settings → Environment Variables). As fixas já estão no `vercel.json`; cadastre as secretas:
   - `APP_KEY` (gere com `php artisan key:generate --show`) e `APP_URL` (ex.: `https://muv-coach.vercel.app`)
   - `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `MYSQL_ATTR_SSL_CA=/etc/pki/tls/certs/ca-bundle.crt`
   - `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS` (Brevo → SMTP & API; o remetente precisa estar verificado no Brevo)
   - `MERCADOPAGO_PUBLIC_KEY`, `MERCADOPAGO_ACCESS_TOKEN` (credenciais de **teste**) e `MERCADOPAGO_WEBHOOK_SECRET`
5. **Webhook do Mercado Pago:** em *Suas integrações → Webhooks*, cadastre `https://<seu-dominio>/api/webhooks/mercadopago` com o evento **Pagamentos**, e copie a assinatura secreta para `MERCADOPAGO_WEBHOOK_SECRET`.

Cartão de teste do Mercado Pago: Mastercard `5031 4332 1540 6351`, validade `11/30`, CVV `123`, titular `APRO` (aprova) ou `OTHE` (recusa), CPF `12345678909`.

## Git em equipe

Cada pessoa cria uma branch para sua tarefa e integra as mudanças depois de revisar o diff. Não enviar `.env`, senhas, documentos reais ou dependências (`vendor`/`node_modules`) ao repositório.
