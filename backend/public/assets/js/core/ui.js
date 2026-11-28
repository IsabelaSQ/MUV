// Utilitários de interface: escapar HTML, toast, modal, formatação e avatares.

export function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[char]));
}

const ICON_PATHS = {
    right: 'M4 10h11m-4-4.5L15.5 10 11 14.5',
    left: 'M16 10H5m4-4.5L4.5 10 9 14.5',
    next: 'M8 5l5 5-5 5',
    prev: 'M12 5l-5 5 5 5',
};

/**
 * Setas desenhadas em SVG, usadas em todos os botões do site no lugar de "→" e "‹".
 * "right"/"left" são setas com haste; "next"/"prev" são chevrons para carrosséis.
 */
export function arrow(direction = 'right') {
    return `<svg class="icon-arrow ${direction}" viewBox="0 0 20 20" aria-hidden="true"><path d="${ICON_PATHS[direction]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

let toastTimer;
export function toast(message) {
    const element = document.getElementById('toast');
    element.textContent = message;
    element.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove('show'), 3200);
}

const modalCleanups = [];
export function showModal(html, { wide = false, onClose } = {}) {
    const back = document.getElementById('modalback');
    document.getElementById('modalcontent').innerHTML = html;
    back.querySelector('.modal').classList.toggle('wide', wide);
    back.classList.add('open');
    if (onClose) {
        modalCleanups.push(onClose);
    }
    const focusable = back.querySelector('.modal input, .modal textarea, .modal select, .modal button:not(.close)');
    focusable?.focus();
}

export function closeModal() {
    document.getElementById('modalback').classList.remove('open');
    while (modalCleanups.length) {
        modalCleanups.pop()();
    }
}

export function initModal() {
    const back = document.getElementById('modalback');
    back.addEventListener('click', (event) => {
        if (event.target === back || event.target.closest('[data-close-modal]')) {
            closeModal();
        }
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && back.classList.contains('open')) {
            closeModal();
        }
    });
}

export function confirmModal({ eyebrow = 'Confirmação', title, text, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', danger = false }) {
    return new Promise((resolve) => {
        let answered = false;
        showModal(`<div class="eyebrow">${esc(eyebrow)}</div><h2>${esc(title)}</h2><p>${esc(text)}</p>
            <div class="modal-actions"><button class="btn light" type="button" data-answer="no">${esc(cancelLabel)}</button>
            <button class="btn ${danger ? 'danger' : 'lime'}" type="button" data-answer="yes">${esc(confirmLabel)}</button></div>`,
        { onClose: () => { if (!answered) { resolve(false); } } });
        document.querySelectorAll('#modalcontent [data-answer]').forEach((button) => {
            button.addEventListener('click', () => {
                answered = true;
                closeModal();
                resolve(button.dataset.answer === 'yes');
            });
        });
    });
}

export function money(value) {
    return Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function shortDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function dateTime(value) {
    if (!value) {
        return '';
    }
    return new Date(value).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function firstName(name) {
    return String(name || '').trim().split(/\s+/)[0] || '';
}

export function initials(name) {
    return String(name || '?').trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase();
}

// Foto de perfil redonda; sem foto, mostra as iniciais.
export function avatar(person, size = 40, extraClass = '') {
    const name = person?.name || '';
    const style = `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px`;
    if (person?.avatar_url) {
        return `<span class="avatar-img ${extraClass}" style="${style}"><img src="${esc(person.avatar_url)}" alt="Foto de ${esc(name)}" loading="lazy"></span>`;
    }
    return `<span class="avatar-img initials ${extraClass}" style="${style}" aria-label="${esc(name)}">${esc(initials(name))}</span>`;
}

export function stars(rating) {
    if (!rating) {
        return '<span class="tiny">Sem avaliações</span>';
    }
    return `⭐ <b>${String(rating).replace('.', ',')}</b>`;
}

export function paragraphs(text) {
    return String(text || '').split(/\n\n+/).map((paragraph) => `<p>${esc(paragraph)}</p>`).join('');
}

export function setBusy(button, busy, label) {
    if (!button) {
        return;
    }
    if (busy) {
        button.dataset.label = button.innerHTML;
        button.disabled = true;
        button.innerHTML = label || 'Aguarde…';
    } else {
        button.disabled = false;
        if (button.dataset.label) {
            button.innerHTML = button.dataset.label;
        }
    }
}

// Reduz a foto no navegador antes do envio (limite de upload da Vercel é 4,5 MB).
export async function resizeImage(file, maxSide = 1400, quality = 0.85) {
    if (!file?.type?.startsWith('image/')) {
        throw new Error('Escolha um arquivo de imagem (JPG, PNG ou WEBP).');
    }
    if (file.size > 15 * 1024 * 1024) {
        throw new Error('A imagem deve ter até 15 MB.');
    }
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob) {
        throw new Error('Não foi possível processar essa foto.');
    }
    return new File([blob], 'foto.jpg', { type: 'image/jpeg' });
}

export const STATUS_LABELS = {
    new: 'Nova solicitação',
    ongoing: 'Em andamento',
    offered: 'Proposta enviada',
    active: 'Acompanhamento ativo',
    paused: 'Pausado · pagamento pendente',
    declined: 'Recusada',
    cancelled: 'Cancelada',
    expired: 'Expirada',
    closed: 'Encerrado',
    completed: 'Concluído',
};

export const PAYMENT_LABELS = {
    approved: 'Aprovado',
    pending: 'Em análise',
    rejected: 'Recusado',
    refunded: 'Estornado',
};
