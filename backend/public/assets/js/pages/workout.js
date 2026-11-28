// Treino do dia com cronômetro por etapas e vídeos de demonstração.
import { api } from '../core/api.js';
import { navigate } from '../core/router.js';
import { esc, avatar, toast, showModal, closeModal, arrow } from '../core/ui.js';

export const TODAY_WORKOUT = {
    title: 'Intervalados · 6 × 400 m',
    subtitle: 'Ritmo controlado · cerca de 35 min',
    stages: [
        { title: 'Aquecimento', duration: '8 min', description: 'Comece com movimento leve e aumente o ritmo aos poucos.', video: 'https://videos.pexels.com/video-files/6207604/6207604-hd_1920_1080_25fps.mp4', stats: [['Duração', '8 min', 'Aquecimento leve'], ['Intensidade', 'Leve', 'Ritmo conversável'], ['Objetivo', 'Preparar', 'Aumente aos poucos']] },
        { title: 'Série principal', duration: '6 × 400 m', description: 'Faça as repetições em ritmo controlado, mantendo a técnica.', video: 'https://videos.pexels.com/video-files/31229036/13338729_1080_1920_30fps.mp4', stats: [['Série principal', '6 × 400 m', 'Ritmo controlado'], ['Tempo previsto', '35 min', 'Sessão completa'], ['Esforço', 'Moderado', 'Sem sprint máximo']] },
        { title: 'Recuperação', duration: '90 s', description: 'Trote ou caminhe leve antes da próxima repetição.', video: 'https://videos.pexels.com/video-files/8381086/8381086-uhd_2560_1440_25fps.mp4', stats: [['Duração', '90 s', 'Entre repetições'], ['Movimento', 'Trote leve', 'Ou caminhe'], ['Próxima série', '400 m', 'Retome com controle']] },
        { title: 'Desaceleração', duration: '5 min', description: 'Reduza o ritmo e termine caminhando ou trotando leve.', video: 'https://videos.pexels.com/video-files/8381086/8381086-uhd_2560_1440_25fps.mp4', stats: [['Duração', '5 min', 'Caminhada ou trote'], ['Intensidade', 'Baixa', 'Reduza aos poucos'], ['Foco', 'Recuperação', 'Observe o corpo']] },
    ],
};

export async function render(root, params, query) {
    const { requests } = await api('/requests');
    const coaching = requests.find((request) => request.status === 'active');
    if (!coaching) {
        toast('Os treinos aparecem quando você tem um acompanhamento ativo.');
        navigate('/aluno', { replace: true });
        return;
    }
    const coach = coaching.coach;

    root.innerHTML = `<a class="btn light sm workout-detail-back" href="/aluno" data-link>${arrow('left')} Voltar aos treinos</a>
        <section class="workout-detail-hero" style="margin-top:16px"><div>
            <div class="eyebrow" style="color:var(--lime)">Treino de hoje · ${esc(coach.sport || 'Corrida')}</div>
            <h1>${esc(TODAY_WORKOUT.title)}</h1><p>${esc(TODAY_WORKOUT.subtitle)}</p>
            <div class="workout-coach-byline">${avatar(coach, 40)}<span>Treino passado por<b>${esc(coach.name)}</b></span></div>
        </div></section>
        <div class="workout-info-grid">
            <section class="panel"><span class="tiny">FOCO</span><h3 style="margin:6px 0">Velocidade com controle</h3><p>Complete as repetições com esforço estável e boa postura.</p></section>
            <section class="panel"><span class="tiny">DURAÇÃO</span><h3 style="margin:6px 0">35 minutos</h3><p>Inclui aquecimento, séries e desaceleração.</p></section>
            <section class="panel"><span class="tiny">INTENSIDADE</span><h3 style="margin:6px 0">Moderada</h3><p>Termine cada repetição sentindo que conseguiria manter o ritmo.</p></section>
        </div>
        <section class="panel"><h2 style="font:700 21px Manrope;margin:0">Como fazer</h2>
            <div class="workout-steps">${TODAY_WORKOUT.stages.map((stage, index) => `<div class="workout-step"><b>${index + 1}. ${esc(stage.title)}</b><span>${esc(stage.duration)} · ${esc(stage.description)}</span></div>`).join('')}</div>
            <p style="margin-top:18px">Orientação de ${esc(coach.name)}. Interrompa se sentir dor ou mal-estar e converse com seu treinador se precisar adaptar o treino.</p>
            <button class="btn lime" type="button" id="start-workout">▶ Começar treino</button>
        </section>`;

    root.querySelector('#start-workout').addEventListener('click', () => startWorkout(coaching));
    if (query.get('iniciar')) {
        history.replaceState({}, '', '/treino');
        startWorkout(coaching);
    }
}

function startWorkout(coaching) {
    let seconds = 0;
    let running = true;
    let stageIndex = 0;
    const timer = setInterval(() => {
        if (!running) {
            return;
        }
        seconds++;
        const display = document.getElementById('workout-timer');
        if (display) {
            display.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
        }
    }, 1000);

    showModal(`<div class="eyebrow">Treino em andamento</div>
        <h2 style="font:700 25px Manrope;margin:5px 0">${esc(TODAY_WORKOUT.title)}</h2>
        <div class="timer-stage-controls">
            <button class="timer-stage-button" id="workout-prev" aria-label="Etapa anterior">${arrow('prev')}</button>
            <div class="timer-readout-wrap"><div class="timer-readout" id="workout-timer">00:00</div><button class="timer-play-overlay" id="workout-toggle" aria-label="Pausar cronômetro"><span id="workout-toggle-icon">Ⅱ</span></button></div>
            <button class="timer-stage-button" id="workout-next" aria-label="Próxima etapa">${arrow('next')}</button>
        </div>
        <p class="timer-stage-position" id="workout-position"></p>
        <p class="timer-state" id="workout-state">Cronometrando seu treino</p>
        <button class="btn timer-finish" id="workout-finish">Finalizar treino</button>
        <div class="timer-summary" id="workout-stats"></div>
        <div class="panel timer-stage-video"><div class="timer-stage-video-head"><strong id="workout-stage-title"></strong><span id="workout-stage-description"></span></div>
            <video id="workout-video" controls playsinline preload="metadata" aria-label="Vídeo de demonstração da etapa"></video></div>`,
    { onClose: () => {
        clearInterval(timer);
        const video = document.getElementById('workout-video');
        video?.pause();
        video?.removeAttribute('src');
    } });

    const paintStage = () => {
        const stage = TODAY_WORKOUT.stages[stageIndex];
        seconds = 0;
        document.getElementById('workout-timer').textContent = '00:00';
        document.getElementById('workout-prev').disabled = stageIndex === 0;
        document.getElementById('workout-next').disabled = stageIndex === TODAY_WORKOUT.stages.length - 1;
        document.getElementById('workout-position').textContent = `Etapa ${stageIndex + 1} de ${TODAY_WORKOUT.stages.length}`;
        document.getElementById('workout-stage-title').textContent = stage.title;
        document.getElementById('workout-stage-description').textContent = `${stage.duration} — ${stage.description}`;
        document.getElementById('workout-stats').innerHTML = stage.stats.map(([label, value, note]) => `<div><small>${esc(label)}</small><b>${esc(value)}</b><small>${esc(note)}</small></div>`).join('');
        const video = document.getElementById('workout-video');
        video.pause();
        video.src = stage.video;
        video.load();
    };
    paintStage();

    document.getElementById('workout-prev').addEventListener('click', () => { stageIndex = Math.max(0, stageIndex - 1); paintStage(); });
    document.getElementById('workout-next').addEventListener('click', () => { stageIndex = Math.min(TODAY_WORKOUT.stages.length - 1, stageIndex + 1); paintStage(); });
    document.getElementById('workout-toggle').addEventListener('click', () => {
        running = !running;
        document.getElementById('workout-toggle-icon').textContent = running ? 'Ⅱ' : '▶';
        document.getElementById('workout-state').textContent = running ? 'Cronometrando seu treino' : 'Cronômetro pausado';
    });
    document.getElementById('workout-finish').addEventListener('click', async () => {
        closeModal();
        try {
            await api(`/requests/${coaching.id}/messages`, { method: 'POST', body: { body: `Treino concluído: ${TODAY_WORKOUT.title}.` } });
        } catch {
            // O registro na conversa é opcional.
        }
        toast('Treino finalizado! Conte como foi na Área do Aluno.');
        navigate('/aluno');
    });
}
