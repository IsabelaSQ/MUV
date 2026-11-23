(() => {
    const apiHost = window.location.hostname || '127.0.0.1';
    const apiBase = `http://${apiHost}:8000/api`;

    async function csrfToken() {
        const response = await fetch(`${apiBase}/auth/csrf-token`, {
            credentials: 'include',
            headers: { Accept: 'application/json' },
        });
        const data = await response.json();
        if (!response.ok || !data.csrf_token) {
            throw new Error('Não foi possível iniciar uma sessão segura.');
        }
        return data.csrf_token;
    }

    async function apiRequest(path, options = {}) {
        const token = await csrfToken();
        const response = await fetch(`${apiBase}${path}`, {
            ...options,
            credentials: 'include',
            headers: {
                Accept: 'application/json',
                'X-CSRF-TOKEN': token,
                ...(options.headers || {}),
            },
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            const validationError = data.errors && Object.values(data.errors)[0]?.[0];
            throw new Error(validationError || data.message || 'Não foi possível concluir a solicitação.');
        }
        return data;
    }

    window.muvApiBase = apiBase;
    window.muvApiRequest = apiRequest;

    function applyUser(user, navigate = true) {
        const app = window.MUV;
        app.role = user.role;
        app.name = user.name;
        app.email = user.email;
        app.authRole = user.role;
        app.credentialReviewNote = user.credential_review_note || null;
        app.credentialNumber = user.credential_number || null;
        const adminMenuItem = document.getElementById('adminMenuItem');
        if (adminMenuItem) {
            adminMenuItem.hidden = user.role !== 'admin';
        }
        if (user.role === 'admin') {
            app.adminInitialized = true;
            if (navigate) {
                go('admin');
            } else {
                setNav();
            }
            return;
        }
        if (user.role === 'coach') {
            app.coachInitialized = true;
            app.credential = user.credential_status || 'pending';
            if (navigate) {
                go(app.credential === 'valid' ? 'coach' : 'coach-review');
            }
            return;
        }
        app.athleteInitialized = true;
        if (navigate) {
            go('athlete');
        } else {
            setNav();
        }
    }
    window.authSubmit = async function () {
        const app = window.MUV;
        const email = document.getElementById('aemail')?.value.trim();
        const password = document.getElementById('apass')?.value;
        if (!email || !password) {
            toast('Preencha e-mail e senha.');
            return;
        }

        try {
            let data;
            if (app.authMode === 'register') {
                const name = document.getElementById('aname')?.value.trim();
                const confirmation = document.getElementById('aconfirm')?.value;
                if (!name || confirmation !== password) {
                    toast('Confira nome e confirmação de senha.');
                    return;
                }

                const form = new FormData();
                form.append('name', name);
                form.append('email', email);
                form.append('password', password);
                form.append('password_confirmation', confirmation);
                form.append('role', app.authRole);
                form.append('terms', '1');
                if (app.authRole === 'coach') {
                    const credential = document.getElementById('acref')?.value.trim();
                    const proof = document.getElementById('acredfile')?.files?.[0];
                    if (!credential || !proof) {
                        toast('Informe o registro e anexe o comprovante.');
                        return;
                    }
                    form.append('credential_number', credential);
                    form.append('credential_document', proof);
                }
                data = await apiRequest('/auth/register', { method: 'POST', body: form });
                applyUser(data.user);
                toast(app.authRole === 'coach' ? 'Cadastro enviado para análise manual.' : 'Conta criada com sucesso.');
                return;
            }

            data = await apiRequest('/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            applyUser(data.user);
            toast('Acesso realizado com sucesso.');
        } catch (error) {
            toast(error.message || 'Não foi possível conectar ao servidor.');
        }
    };

    window.logout = async function () {
        try {
            await apiRequest('/auth/logout', { method: 'POST' });
        } catch (error) {
            toast(error.message || 'Não foi possível encerrar a sessão.');
            return;
        }
        const adminMenuItem = document.getElementById('adminMenuItem');
        if (adminMenuItem) {
            adminMenuItem.hidden = true;
        }
        window.MUV.role = null;
        window.MUV.name = 'Lucas Vasconcelos';
        window.MUV.email = '';
        go('home');
    };

    fetch(`${apiBase}/auth/me`, {
        credentials: 'include',
        headers: { Accept: 'application/json' },
    }).then(async (response) => {
        if (response.ok) {
            const data = await response.json();
            applyUser(data.user);
        }
    }).catch(() => {});
})();





