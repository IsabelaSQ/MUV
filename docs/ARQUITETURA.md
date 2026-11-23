# Arquitetura inicial

## Decisões fechadas

- Linguagens: PHP no backend e JavaScript, HTML e CSS no frontend.
- Backend: Laravel 13, com Models, Controllers e rotas de API que respondem JSON.
- Frontend: preservar a interface e os fluxos do protótipo; separar os estilos e os scripts em arquivos próprios.
- Banco de desenvolvimento: MySQL local. Nenhum serviço hospedado pago é requisito.
- Perfis previstos: atleta, treinador e administrador. A criação de contas administrativas não será pública.
- Dados da demonstração devem ser fictícios. Não enviar documentos pessoais reais nem credenciais ao Git.

## Como manter a fidelidade ao protótipo

O arquivo original em `outputs/` permanece intacto. `frontend/index.html` carrega a folha de estilos extraída e os scripts clássicos na mesma ordem em que apareciam no documento, preservando dependências globais e handlers inline enquanto a interface é integrada gradualmente à API.

Os scripts estão inicialmente numerados (`001`–`040`) para preservar sua ordem e evitar mudar interações nesta etapa. Depois, ao conectar cada fluxo ao backend, os trechos podem ser reorganizados por domínio (autenticação, match, blog, treino, conversas e perfil), sempre em alterações pequenas.

## Limites da primeira separação

A tela continua sendo o protótipo demonstrativo. Os dados e ações ainda não são persistidos no Laravel/MySQL. Login real, autorização por perfil, API dos fluxos e uploads precisam ser implementados em etapas seguintes, mantendo o comportamento visual aprovado.
