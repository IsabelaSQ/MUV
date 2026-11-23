(() => {
    const originalAuthPage = window.authPage;

    window.authPage = function (root) {
        originalAuthPage(root);
        if (window.MUV.authMode === 'login') {
            const rolePicker = root.querySelector('.rolepick');
            if (rolePicker) {
                rolePicker.style.display = 'none';
            }
            const asideText = root.querySelector('.authaside p');
            if (asideText) {
                asideText.textContent = 'Entre para continuar na sua área.';
            }
        }
    };
    function escapeHtml(value) {
        return window.esc(String(value ?? ''));
    }

    function documentDate(value) {
        if (!value) {
            return 'Data não disponível';
        }
        return new Date(value).toLocaleString('pt-BR', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    }

    async function loadCredentialQueue(root) {
        try {
            const data = await window.muvApiRequest('/admin/coach-credentials');
            if (window.MUV.role !== 'admin') {
                return;
            }
            const coaches = data.coaches || [];
            root.innerHTML = `
                <div class="eyebrow">Painel de administração</div>
                <section class="hero admin-review-hero">
                    <div><h1>Credenciais de treinadores</h1><p>Analise os dados enviados antes de liberar um perfil na busca.</p></div>
                    <span class="tag">${coaches.length} pendente${coaches.length === 1 ? '' : 's'}</span>
                </section>
                ${coaches.length ? `<div class="admin-review-grid">${coaches.map((coach) => `
                    <article class="panel admin-review-card">
                        <div class="admin-review-heading"><div><h2>${escapeHtml(coach.name)}</h2><p>${escapeHtml(coach.email)}</p></div><span class="tag">Em análise</span></div>
                        <dl><div><dt>Registro profissional</dt><dd>${escapeHtml(coach.credential_number)}</dd></div><div><dt>Conta criada</dt><dd>${escapeHtml(documentDate(coach.submitted_at))}</dd></div></dl>
                        <div class="admin-review-actions">
                            <button class="btn light" onclick="openCoachCredential(${Number(coach.id)})" ${coach.document_available ? '' : 'disabled'}>Abrir comprovante</button>
                            <button class="btn light admin-reject-button" onclick="rejectCoachCredential(${Number(coach.id)})">Recusar</button>
                            <button class="btn lime" onclick="approveCoachCredential(${Number(coach.id)})">Aprovar credencial</button>
                        </div>
                    </article>`).join('')}</div>` : '<section class="panel admin-review-empty"><h2>Nenhuma credencial pendente</h2><p>Novos cadastros de treinadores aparecerão aqui.</p></section>'}
            `;
        } catch (error) {
            root.innerHTML = `<div class="eyebrow">Painel de administração</div><section class="panel admin-review-empty"><h2>Não foi possível carregar a fila</h2><p>${escapeHtml(error.message)}</p></section>`;
        }
    }

    window.adminPage = function (root) {
        root.className = 'main';
        if (window.MUV.role !== 'admin') {
            root.innerHTML = '<section class="panel admin-review-empty"><h2>Acesso restrito</h2><p>Entre com uma conta administradora para revisar credenciais.</p></section>';
            return;
        }
        root.innerHTML = '<section class="panel admin-review-empty"><p>Carregando credenciais pendentes…</p></section>';
        loadCredentialQueue(root);
    };

    window.openCoachCredential = function (coachId) {
        window.open(`${window.muvApiBase}/admin/coach-credentials/${coachId}/document`, '_blank', 'noopener');
    };

    window.approveCoachCredential = async function (coachId) {
        if (!window.confirm('Aprovar esta credencial?')) {
            return;
        }
        try {
            await window.muvApiRequest(`/admin/coach-credentials/${coachId}/approve`, { method: 'POST' });
            window.toast('Credencial aprovada. O perfil do treinador foi liberado.');
            window.adminPage(document.getElementById('screen'));
        } catch (error) {
            window.toast(error.message || 'Não foi possível aprovar a credencial.');
        }
    };

    window.rejectCoachCredential = function (coachId) {
        window.showModal(`
            <div class="eyebrow">Revisão da credencial</div>
            <h2>Recusar documento</h2>
            <p>Explique a correção necessária para o treinador.</p>
            <div class="field"><label for="credential-rejection-note">Motivo da recusa</label><textarea id="credential-rejection-note" rows="4" maxlength="1000" placeholder="Ex.: O número de registro não está legível."></textarea></div>
            <button class="btn lime" onclick="submitCoachCredentialRejection(${Number(coachId)})">Confirmar recusa</button>
        `);
    };

    window.submitCoachCredentialRejection = async function (coachId) {
        const note = document.getElementById('credential-rejection-note')?.value.trim();
        if (!note) {
            window.toast('Informe o motivo da recusa.');
            return;
        }
        try {
            await window.muvApiRequest(`/admin/coach-credentials/${coachId}/reject`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ note }),
            });
            window.closeModal();
            window.toast('Credencial recusada. O motivo ficará disponível para o treinador.');
            window.adminPage(document.getElementById('screen'));
        } catch (error) {
            window.toast(error.message || 'Não foi possível recusar a credencial.');
        }
    };

    window.coachReviewPage = function (root) {
        const status = window.MUV.credential;
        const note = window.MUV.credentialReviewNote;
        root.className = 'main';
        root.innerHTML = `
            <div class="eyebrow">Validação profissional</div>
            <section class="panel admin-layout coach-credential-status">
                <h1>${status === 'rejected' ? 'Corrija sua documentação' : status === 'valid' ? 'Credencial validada' : 'Credencial em análise'}</h1>
                <p>${status === 'rejected' ? 'A análise pediu uma correção. Atualize os dados abaixo e envie novamente.' : status === 'valid' ? 'Sua credencial foi aprovada e seu perfil está liberado.' : 'Seu perfil fica oculto da busca enquanto a equipe analisa o comprovante.'}</p>
                ${status === 'rejected' && note ? `<div class="dangerbox"><b>Motivo informado:</b> ${escapeHtml(note)}</div>` : ''}
                ${status === 'rejected' ? `<div class="field"><label for="updatedcref">Número de registro</label><input id="updatedcref" value="${escapeHtml(window.MUV.credentialNumber || '')}" placeholder="CREF 000000-G/XX"></div><div class="field"><label for="updateddoc">Comprovante atualizado</label><input id="updateddoc" type="file" accept="image/*,.pdf"></div><button class="btn lime" onclick="resubmitCredential()">Reenviar para análise</button>` : ''}
                ${status === 'valid' ? '<button class="btn lime" onclick="go(\'coach\')">Ir para área do treinador</button>' : ''}
            </section>
        `;
    };

    window.resubmitCredential = async function () {
        const credential = document.getElementById('updatedcref')?.value.trim();
        const proof = document.getElementById('updateddoc')?.files?.[0];
        if (!credential || !proof) {
            window.toast('Informe o registro e anexe o comprovante atualizado.');
            return;
        }
        const form = new FormData();
        form.append('credential_number', credential);
        form.append('credential_document', proof);
        try {
            const data = await window.muvApiRequest('/auth/credential', { method: 'POST', body: form });
            window.MUV.credential = data.user.credential_status;
            window.MUV.credentialReviewNote = null;
            window.MUV.credentialNumber = credential;
            window.toast('Documentação reenviada para análise.');
            window.go('coach-review');
        } catch (error) {
            window.toast(error.message || 'Não foi possível reenviar a documentação.');
        }
    };
})();




