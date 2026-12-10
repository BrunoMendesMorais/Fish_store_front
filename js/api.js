// Endereço da API (projeto Fish-Store). Usado quando as telas forem ligadas ao back-end.
export const API_URL = 'http://localhost:3000/api';

export async function requisicao(caminho, opcoes = {}) {
    const resposta = await fetch(`${API_URL}${caminho}`, {
        headers: { 'Content-Type': 'application/json' },
        ...opcoes
    });

    if (!resposta.ok) {
        const erro = await resposta.json().catch(() => ({}));
        throw new Error(erro.message ?? `Erro ${resposta.status}`);
    }

    return resposta.status === 204 ? null : resposta.json();
}
