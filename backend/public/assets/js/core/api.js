// Cliente da API Laravel. O site e a API ficam no mesmo endereço,
// então os cookies de sessão funcionam sem configuração extra.

let csrfToken = null;

async function fetchCsrfToken() {
    const response = await fetch('/api/auth/csrf-token', {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
    });
    const data = await response.json();
    csrfToken = data.csrf_token;
    return csrfToken;
}

export class ApiError extends Error {
    constructor(message, status, data) {
        super(message);
        this.status = status;
        this.data = data;
    }
}

function firstValidationError(data) {
    if (!data?.errors) {
        return null;
    }
    const first = Object.values(data.errors)[0];
    return Array.isArray(first) ? first[0] : null;
}

export async function api(path, { method = 'GET', body, retry = true } = {}) {
    const headers = { Accept: 'application/json' };
    const options = { method, credentials: 'same-origin', headers };

    if (method !== 'GET') {
        headers['X-CSRF-TOKEN'] = csrfToken || (await fetchCsrfToken());
    }

    if (body instanceof FormData) {
        options.body = body;
    } else if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(`/api${path}`, options);
    } catch {
        throw new ApiError('Sem conexão com o servidor. Verifique sua internet.', 0, null);
    }

    // Token CSRF expirado (por exemplo, depois de login/logout): busca outro e tenta de novo.
    if (response.status === 419 && retry) {
        await fetchCsrfToken();
        return api(path, { method, body, retry: false });
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const message = firstValidationError(data) || data.message || 'Não foi possível concluir a solicitação.';
        throw new ApiError(message, response.status, data);
    }

    return data;
}

export function resetCsrf() {
    csrfToken = null;
}
