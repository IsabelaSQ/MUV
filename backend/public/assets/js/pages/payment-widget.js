// Formulário de pagamento reutilizado pelo aluno (contratar treinador) e pelo
// treinador (assinar o plano Pro).
//
// Com as chaves do Mercado Pago configuradas, usa o Card Payment Brick:
// os dados do cartão vão direto para o Mercado Pago, que devolve um token.
// Sem chaves (ambiente local), mostra botões de simulação.
import { api } from '../core/api.js';
import { store } from '../core/state.js';
import { esc, toast, money, setBusy } from '../core/ui.js';

let sdkPromise;
function loadMercadoPagoSdk() {
    sdkPromise ||= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://sdk.mercadopago.com/js/v2';
        script.onload = () => resolve(window.MercadoPago);
        script.onerror = () => reject(new Error('Não foi possível carregar o Mercado Pago.'));
        document.head.appendChild(script);
    });
    return sdkPromise;
}

function resultBox(container, ok, message) {
    container.innerHTML = `<div class="success show"><div class="check" style="${ok ? '' : 'background:#ffd9d3'}">${ok ? '✓' : '!'}</div><h2>${ok ? 'Pagamento aprovado!' : 'Pagamento não concluído'}</h2><p>${esc(message)}</p></div>`;
}

export async function mountPayment(container, { amount, endpoint, onApproved }) {
    const config = await api('/payments/config');

    if (config.provider !== 'mercadopago') {
        container.innerHTML = `<div class="sim-box">
            <span class="tag">Modo de teste local</span>
            <p class="tiny">As chaves do Mercado Pago ainda não foram configuradas neste ambiente. Use os botões abaixo para simular a resposta do pagamento.</p>
            <button class="btn lime" type="button" data-simulate="approved" style="width:100%">Simular pagamento aprovado · ${money(amount)}</button>
            <button class="btn light sm" type="button" data-simulate="rejected" style="width:100%;margin-top:8px">Simular cartão recusado</button>
        </div>`;
        container.querySelectorAll('[data-simulate]').forEach((button) => button.addEventListener('click', async () => {
            setBusy(button, true, 'Processando…');
            try {
                const data = await api(endpoint, { method: 'POST', body: { simulate: button.dataset.simulate } });
                toast(data.message);
                resultBox(container, true, 'Tudo certo. Você será redirecionado.');
                setTimeout(onApproved, 1200);
            } catch (error) {
                toast(error.message);
                setBusy(button, false);
            }
        }));
        return;
    }

    container.innerHTML = `<div id="card-brick"></div>
        <details class="test-cards"><summary>Cartões de teste do Mercado Pago</summary>
            <p class="tiny">Ambiente de teste: nenhum valor é cobrado. Use o cartão Mastercard <b>5031 4332 1540 6351</b>, validade <b>11/30</b>, CVV <b>123</b>. No nome do titular, digite <b>APRO</b> para aprovar ou <b>OTHE</b> para recusar. CPF: <b>12345678909</b>.</p>
        </details>`;

    try {
        const MercadoPago = await loadMercadoPagoSdk();
        const mp = new MercadoPago(config.public_key, { locale: 'pt-BR' });
        await mp.bricks().create('cardPayment', 'card-brick', {
            initialization: { amount: Number(amount), payer: { email: store.user?.email || '' } },
            customization: { visual: { style: { theme: 'default', customVariables: { baseColor: '#171918' } } }, paymentMethods: { maxInstallments: 1 } },
            callbacks: {
                onReady: () => {},
                onError: (error) => console.error(error),
                onSubmit: async (formData) => {
                    try {
                        const data = await api(endpoint, { method: 'POST', body: { form_data: formData } });
                        toast(data.message);
                        if (data.payment.status === 'approved') {
                            resultBox(container, true, 'Tudo certo. Você será redirecionado.');
                            setTimeout(onApproved, 1500);
                        } else {
                            resultBox(container, false, data.message);
                        }
                    } catch (error) {
                        toast(error.message);
                        throw error;
                    }
                },
            },
        });
    } catch (error) {
        container.innerHTML = `<div class="dangerbox">${esc(error.message)}</div>`;
    }
}
