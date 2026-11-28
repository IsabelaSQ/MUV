# Arquitetura

## Visão geral

- **Um único projeto Laravel** (`backend/`) serve a API (`/api/*`) e o site (`public/index.html`). Como site e API têm o mesmo endereço, o login por sessão (cookie) funciona sem configuração de CORS.
- **Site:** HTML, CSS e JavaScript puro com módulos ES. `assets/js/core/` tem o cliente da API, o roteador (History API), a navbar e utilitários; `assets/js/pages/` tem um arquivo por tela.
- **Visual:** `assets/css/base.css` é o CSS aprovado do protótipo; `assets/css/muv.css` traz os estilos novos.
- **Dados por usuário:** toda consulta da API filtra pela pessoa logada. Conversas só abrem para o aluno e o treinador envolvidos, pagamentos só para quem pagou e comprovantes só para o dono e a administração. Os testes em `tests/Feature/CoachingFlowTest.php` cobrem essas regras.
- **Arquivos (fotos e comprovantes):** ficam no banco (tabela `media`), porque a Vercel não tem disco persistente.
- **Prazos** (solicitação expira em 3 dias, plano pausa quando o período pago termina) são aplicados quando os dados são lidos, sem precisar de tarefas agendadas.

## Perfis

Aluno, treinador e administrador. Treinadores podem navegar como aluno ("Entrar como aluno" no menu do perfil), usando a mesma conta. Contas administrativas não são criadas pelo site: use `php artisan muv:make-admin email@exemplo.com`.

## Pagamentos

- Mercado Pago, Checkout Transparente com o *Card Payment Brick*: os dados do cartão vão direto ao Mercado Pago, que devolve um token; o backend cria o pagamento com o valor que está no banco.
- Webhook em `POST /api/webhooks/mercadopago`, com validação da assinatura `x-signature`. O backend sempre consulta o pagamento na API do Mercado Pago antes de confiar na notificação.
- Sem credenciais configuradas, o sistema usa o modo **simulado** (para desenvolvimento local).
- Treinadores escolhem entre o plano Essencial (grátis, taxa de 15%) e o Pro (R$ 39,90/mês, taxa de 8%).

## E-mail

Redefinição de senha pelo *password broker* do Laravel. O link aponta para `/redefinir-senha?token=…&email=…`, que valida o token antes de mostrar o formulário. O envio usa o SMTP do Brevo.
