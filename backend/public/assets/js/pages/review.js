import { api } from '../core/api.js';
import { navigate } from '../core/router.js';
import { esc, avatar, toast, setBusy } from '../core/ui.js';

export async function render(root, params) {
    const { request } = await api(`/requests/${params.id}`);
    if (request.reviewed) {
        toast('Você já avaliou este acompanhamento.');
        navigate('/aluno', { replace: true });
        return;
    }

    root.innerHTML = `<section class="panel" style="max-width:600px;margin:auto">
        <div class="eyebrow">Avaliação</div>
        <h1 style="font:700 26px Manrope">Como foi treinar com ${esc(request.coach.name.split(' ')[0])}?</h1>
        <div class="modalcoach">${avatar(request.coach, 46)}<div><b>${esc(request.coach.name)}</b><div class="tiny">${esc(request.coach.sport || '')}</div></div></div>
        <form id="review-form">
            <label>Nota</label>
            <div class="star-input" role="radiogroup" aria-label="Nota de 1 a 5">${[1, 2, 3, 4, 5].map((value) => `<button type="button" data-star="${value}" aria-label="${value} estrela${value > 1 ? 's' : ''}">★</button>`).join('')}</div>
            <div class="field"><label for="review-comment">Comentário</label><textarea id="review-comment" rows="4" maxlength="1000" placeholder="Conte o que funcionou e o que poderia melhorar"></textarea></div>
            <button class="btn lime" type="submit">Enviar avaliação</button>
        </form>
    </section>`;

    let rating = 5;
    const paintStars = () => root.querySelectorAll('[data-star]').forEach((star) => star.classList.toggle('on', Number(star.dataset.star) <= rating));
    paintStars();
    root.querySelectorAll('[data-star]').forEach((star) => star.addEventListener('click', () => { rating = Number(star.dataset.star); paintStars(); }));

    root.querySelector('#review-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const button = event.currentTarget.querySelector('button[type="submit"]');
        setBusy(button, true, 'Enviando…');
        try {
            await api(`/requests/${request.id}/review`, { method: 'POST', body: { rating, comment: root.querySelector('#review-comment').value.trim() || null } });
            toast('Obrigado! Sua avaliação foi publicada no perfil do treinador.');
            navigate('/aluno');
        } catch (error) {
            toast(error.message);
            setBusy(button, false);
        }
    });
}
