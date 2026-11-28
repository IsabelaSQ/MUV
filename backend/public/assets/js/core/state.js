// Estado global mínimo: só a pessoa logada. Os demais dados vêm da API a cada tela.
import { api } from './api.js';

export const store = {
    user: null,
};

export async function loadUser() {
    try {
        const data = await api('/auth/me');
        store.user = data.user;
    } catch {
        store.user = null;
    }
    return store.user;
}

export function setUser(user) {
    store.user = user;
}

export function mode() {
    return store.user?.mode || null;
}

export function isAthlete() {
    return mode() === 'athlete';
}

export function isCoachMode() {
    return mode() === 'coach';
}

export function homeFor(user = store.user) {
    if (!user) {
        return '/';
    }
    if (user.mode === 'admin') {
        return '/admin';
    }
    if (user.mode === 'coach') {
        return user.credential_status === 'valid' ? '/treinador' : '/credencial';
    }
    return '/aluno';
}
