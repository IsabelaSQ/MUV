import { arrow } from '../core/ui.js';
import { store } from '../core/state.js';

export async function render(root) {
    root.className = 'landing about-page';
    root.innerHTML = `
        <section class="about-hero">
            <div>
                <div class="eyebrow">Sobre nós</div>
                <h1>Treinar fica mais fácil<br>quando a <em>parceria</em> é certa.</h1>
                <p>A MUV nasceu de uma pergunta simples: por que é tão difícil encontrar um treinador que combine com a nossa rotina, nossos objetivos e nosso bolso? Criamos uma plataforma que aproxima alunos e profissionais qualificados, do primeiro contato ao acompanhamento do dia a dia.</p>
            </div>
        </section>

        <section class="about-grid">
            <article class="benefit"><div class="icon">✦</div><h3>Nossa missão</h3><p>Conectar pessoas a treinadores com credenciais verificadas, para que todo mundo treine com orientação de verdade e no próprio ritmo.</p></article>
            <article class="benefit"><div class="icon">↗</div><h3>Nossa visão</h3><p>Ser o lugar onde alunos e treinadores constroem relações de confiança e acompanham a evolução juntos.</p></article>
            <article class="benefit"><div class="icon">♡</div><h3>Nossos valores</h3><p>Transparência nos valores, respeito aos dados de cada pessoa e incentivo a uma prática esportiva saudável e sustentável.</p></article>
        </section>

        <section class="how about-how">
            <div><div class="eyebrow" style="color:var(--lime)">Para quem é a MUV</div><h2>Dois lados da mesma conexão.</h2><p>A plataforma atende quem quer treinar e quem vive de ensinar.</p></div>
            <div class="steps about-steps">
                <div class="step"><b>Alunos</b><span>Encontram treinadores compatíveis no Match, conversam antes de contratar, pagam com segurança e acompanham os treinos em um só lugar.</span></div>
                <div class="step"><b>Treinadores</b><span>Validam a credencial, recebem solicitações de alunos alinhados ao seu trabalho, publicam conteúdos no Blog e acompanham os ganhos no Financeiro.</span></div>
            </div>
        </section>

        <div class="section-head"><div><h2>Como garantimos a confiança</h2><p>O que fazemos para que cada conexão seja segura.</p></div></div>
        <section class="trustgrid">
            <article class="benefit"><div class="icon">✓</div><h3>Credenciais analisadas</h3><p>Todo treinador envia o registro profissional (CREF ou equivalente), que é revisado pela equipe antes de o perfil aparecer no Match.</p></article>
            <article class="benefit"><div class="icon">⌑</div><h3>Dados protegidos</h3><p>Cada conta acessa apenas as próprias informações e conversas. Comprovantes ficam restritos à administração.</p></article>
            <article class="benefit"><div class="icon">R$</div><h3>Pagamento transparente</h3><p>O aluno só paga depois de revisar a proposta do treinador. O pagamento é processado pelo Mercado Pago.</p></article>
        </section>

        <section class="about-team panel">
            <div class="eyebrow">Projeto acadêmico</div>
            <h2>Feito por estudantes, para quem se movimenta.</h2>
            <p>A MUV é um projeto acadêmico desenvolvido com PHP (Laravel), JavaScript, HTML e CSS. Os perfis, avaliações e pagamentos exibidos são demonstrativos e rodam em ambiente de teste.</p>
        </section>

        <section class="publiccta">
            <div><h2>Vamos começar?</h2><p>Explore os treinadores disponíveis ou crie sua conta gratuitamente.</p></div>
            <a class="btn lime" href="${store.user ? '/match' : '/cadastro'}" data-link>${store.user ? 'Ir para o Match' : 'Criar minha conta'} ${arrow()}</a>
        </section>`;
}
