// Perfil no estilo rede social: capa, foto, bio e dados editáveis.
import { api } from '../core/api.js';
import { store, setUser } from '../core/state.js';
import { renderLayout } from '../core/layout.js';
import { esc, avatar, toast, resizeImage, setBusy, shortDate } from '../core/ui.js';

const SPORTS = ['Corrida de rua', 'Musculação', 'Natação', 'Treinamento funcional', 'Triatlo', 'Ciclismo', 'Yoga', 'Pilates', 'Mobilidade', 'Artes marciais'];

function options(values, current) {
    return `<option value="">Selecione</option>${values.map((value) => `<option ${value === current ? 'selected' : ''}>${esc(value)}</option>`).join('')}`;
}

function athleteFields(profile) {
    return `<h3 class="profile-section-title">Preferências de treino</h3>
        <p class="tiny">Usamos estes dados para ordenar os treinadores no Match. Não pedimos dados de saúde nesta etapa.</p>
        <div class="profilegrid">
            <div class="field"><label for="p-modality">Modalidade <span class="profile-required">Obrigatório</span></label><select id="p-modality">${options(SPORTS, profile.modality)}</select></div>
            <div class="field"><label for="p-level">Nível de experiência <span class="profile-required">Obrigatório</span></label><select id="p-level">${options(['Iniciante', 'Intermediário', 'Avançado'], profile.level)}</select></div>
            <div class="field"><label for="p-goal">Objetivo <span class="profile-required">Obrigatório</span></label><select id="p-goal">${options(['Melhorar condicionamento', 'Ganhar força', 'Preparar para uma prova', 'Aprender uma modalidade', 'Outro'], profile.goal)}</select></div>
            <div class="field"><label for="p-budget">Orçamento mensal <span class="profile-required">Obrigatório</span></label><select id="p-budget">${options(['Até R$ 180', 'R$ 181 a R$ 250', 'R$ 251 a R$ 350', 'Acima de R$ 350'], profile.budget)}</select></div>
            <div class="field"><label for="p-format">Formato de atendimento <span class="profile-required">Obrigatório</span></label><select id="p-format">${options(['Remoto', 'Presencial', 'Híbrido'], profile.format)}</select></div>
            <div class="field"><label for="p-availability">Disponibilidade <span class="profile-required">Obrigatório</span></label><select id="p-availability">${options(['Manhã', 'Tarde', 'Noite', 'Fins de semana'], profile.availability)}</select></div>
        </div>`;
}

function coachFields(profile) {
    const formats = profile.formats || [];
    return `<h3 class="profile-section-title">Perfil profissional</h3>
        <p class="tiny">É assim que os alunos veem você no Match.</p>
        <div class="profilegrid">
            <div class="field"><label for="c-sport">Modalidade principal</label><select id="c-sport">${options(SPORTS, profile.sport)}</select></div>
            <div class="field"><label for="c-headline">Especialidades (aparece abaixo do nome)</label><input id="c-headline" maxlength="160" value="${esc(profile.headline || '')}" placeholder="Ex.: Corrida • 5 km a maratona"></div>
            <div class="field"><label for="c-price">Valor mensal inicial (R$)</label><input id="c-price" type="number" min="30" max="5000" value="${esc(profile.price || '')}"></div>
            <div class="field"><label for="c-level">Nível dos alunos</label><select id="c-level">${options(['Iniciante', 'Intermediário', 'Avançado', 'Iniciante a avançado', 'Todos os níveis'], profile.level)}</select></div>
            <div class="field"><label for="c-availability">Disponibilidade</label><select id="c-availability">${options(['Manhã', 'Tarde', 'Noite', 'Fins de semana'], profile.availability)}</select></div>
            <div class="field"><label>Formatos de atendimento</label><div class="check-row">${['Remoto', 'Presencial', 'Híbrido'].map((format) => `<label class="check-chip"><input type="checkbox" value="${format}" data-format ${formats.includes(format) ? 'checked' : ''}> ${format}</label>`).join('')}</div></div>
        </div>
        <div class="field"><label for="c-about">Apresentação e metodologia</label><textarea id="c-about" rows="4" maxlength="1500">${esc(profile.about || '')}</textarea></div>`;
}

export async function render(root) {
    const user = store.user;
    const isCoachAccount = user.role === 'coach';
    const roleLabel = { admin: 'Administração', coach: 'Treinador(a)', athlete: 'Aluno(a)' }[user.role];

    root.innerHTML = `<div class="eyebrow">Sua conta</div>
        <section class="social-profile">
            <div class="social-cover" id="cover" style="${user.cover_url ? `background-image:url('${esc(user.cover_url)}')` : ''}">
                <label class="cover-button" title="Trocar capa"><input type="file" accept="image/jpeg,image/png,image/webp" id="cover-input" hidden>📷 ${user.cover_url ? 'Trocar capa' : 'Adicionar capa'}</label>
            </div>
            <div class="social-head">
                <div class="social-avatar">
                    ${avatar(user, 128, 'social-avatar-img')}
                    <label class="avatar-button" title="Trocar foto"><input type="file" accept="image/jpeg,image/png,image/webp" id="avatar-input" hidden>📷</label>
                </div>
                <div class="social-identity">
                    <h1>${esc(user.name)}</h1>
                    <p>${roleLabel}${user.city ? ` · ${esc(user.city)}` : ''} · na MUV desde ${shortDate(user.created_at)}</p>
                    ${user.bio ? `<p class="social-bio">${esc(user.bio)}</p>` : '<p class="social-bio tiny">Conte um pouco sobre você na bio abaixo.</p>'}
                </div>
                <div class="social-actions">
                    <label class="btn light sm"><input type="file" accept="image/jpeg,image/png,image/webp" id="avatar-input-2" hidden>${user.avatar_url ? 'Trocar foto' : 'Adicionar foto'}</label>
                    ${user.avatar_url ? '<button class="btn light sm" type="button" id="remove-avatar">Remover foto</button>' : ''}
                </div>
            </div>
        </section>

        <section class="panel profile-form">
            <h3 class="profile-section-title">Informações pessoais</h3>
            <div class="profilegrid">
                <div class="field"><label for="p-name">Nome</label><input id="p-name" maxlength="255" value="${esc(user.name)}"></div>
                <div class="field"><label for="p-email">E-mail</label><input id="p-email" type="email" value="${esc(user.email)}"></div>
                <div class="field"><label for="p-city">Cidade</label><input id="p-city" maxlength="120" value="${esc(user.city || '')}" placeholder="Ex.: Joinville, SC"></div>
            </div>
            <div class="field"><label for="p-bio">Bio</label><textarea id="p-bio" rows="3" maxlength="600" placeholder="Ex.: Corro há 2 anos e quero fazer minha primeira meia maratona.">${esc(user.bio || '')}</textarea></div>
            ${user.mode === 'athlete' ? athleteFields(user.athlete_profile || {}) : ''}
            ${isCoachAccount && user.mode === 'coach' ? coachFields(user.coach_profile || {}) : ''}
            ${isCoachAccount && user.mode === 'coach' ? `<div class="settingrow"><div><b>Credencial profissional</b><p>${esc(user.credential_number || '')} · ${user.credential_status === 'valid' ? 'Validada' : user.credential_status === 'pending' ? 'Em análise' : 'Precisa de correção'}</p></div><a class="btn light sm" href="/credencial" data-link>Gerenciar</a></div>` : ''}
            <div class="profile-form-actions"><button class="btn lime" type="button" id="save-profile">Salvar perfil</button></div>
        </section>`;

    const $ = (selector) => root.querySelector(selector);

    const upload = async (kind, file) => {
        if (!file) {
            return;
        }
        try {
            const resized = await resizeImage(file, kind === 'avatar' ? 600 : 1600);
            const body = new FormData();
            body.append('photo', resized);
            toast('Enviando foto…');
            const data = await api(`/profile/photo/${kind}`, { method: 'POST', body });
            setUser(data.user);
            toast(kind === 'avatar' ? 'Foto de perfil atualizada.' : 'Capa atualizada.');
            renderLayout({ page: 'profile' });
            render(root);
        } catch (error) {
            toast(error.message);
        }
    };
    $('#avatar-input').addEventListener('change', (event) => upload('avatar', event.target.files[0]));
    $('#avatar-input-2').addEventListener('change', (event) => upload('avatar', event.target.files[0]));
    $('#cover-input').addEventListener('change', (event) => upload('cover', event.target.files[0]));
    $('#remove-avatar')?.addEventListener('click', async () => {
        const data = await api('/profile/photo/avatar', { method: 'DELETE' });
        setUser(data.user);
        toast('Foto removida.');
        renderLayout({ page: 'profile' });
        render(root);
    });

    $('#save-profile').addEventListener('click', async (event) => {
        const body = {
            name: $('#p-name').value.trim(),
            email: $('#p-email').value.trim(),
            city: $('#p-city').value.trim() || null,
            bio: $('#p-bio').value.trim() || null,
        };
        if (user.mode === 'athlete') {
            body.athlete_profile = {
                modality: $('#p-modality').value || null,
                level: $('#p-level').value || null,
                goal: $('#p-goal').value || null,
                budget: $('#p-budget').value || null,
                format: $('#p-format').value || null,
                availability: $('#p-availability').value || null,
            };
            if (['Presencial', 'Híbrido'].includes(body.athlete_profile.format) && !body.city) {
                toast('Informe sua cidade para atendimento presencial ou híbrido.');
                return;
            }
        }
        if (isCoachAccount && user.mode === 'coach') {
            body.coach_profile = {
                sport: $('#c-sport').value || null,
                headline: $('#c-headline').value.trim() || null,
                price: Number($('#c-price').value) || null,
                level: $('#c-level').value || null,
                availability: $('#c-availability').value || null,
                about: $('#c-about').value.trim() || null,
                formats: [...root.querySelectorAll('[data-format]:checked')].map((input) => input.value),
            };
        }
        setBusy(event.currentTarget, true, 'Salvando…');
        try {
            const data = await api('/profile', { method: 'PATCH', body });
            setUser(data.user);
            const missing = data.user.athlete_profile?.missing || [];
            toast(user.mode === 'athlete' && missing.length ? `Perfil salvo. Ainda faltam: ${missing.join(', ')}.` : 'Perfil atualizado.');
            renderLayout({ page: 'profile' });
            render(root);
        } catch (error) {
            toast(error.message);
            setBusy(event.currentTarget, false);
        }
    });
}
