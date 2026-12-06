// js/api.js - Funções compartilhadas por todas as páginas
//   - apiFetch / apiJson: chamam a API enviando o token do Firebase
//   - notificar: mostra avisos (toasts do Bootstrap)
//   - escapeHtml, formatação de datas e "badges" de status

// Promessa que resolve quando o Firebase termina de verificar se há usuário logado
const authReady = new Promise((resolve) => {
    const cancelar = auth.onAuthStateChanged((user) => {
        cancelar(); // só precisamos da primeira resposta
        resolve(user);
    });
});

// Redireciona para o login (as páginas ficam todas na mesma pasta /pages)
function irParaLogin() {
    if (!window.location.pathname.endsWith("login.html")) {
        window.location.href = "login.html";
    }
}

// fetch "turbinado": adiciona o cabeçalho Authorization: Bearer <token>
async function apiFetch(caminho, opcoes = {}) {
    await authReady;
    const usuario = auth.currentUser;

    if (!usuario) {
        irParaLogin();
        throw new Error("Usuário não autenticado");
    }

    // O Firebase renova o token automaticamente quando ele expira
    const token = await usuario.getIdToken();
    const headers = new Headers(opcoes.headers || {});
    headers.set("Authorization", `Bearer ${token}`);

    let resposta;
    try {
        resposta = await fetch(`${API_BASE_URL}${caminho}`, { ...opcoes, headers });
    } catch (error) {
        console.error("Falha de rede ao chamar a API:", error);
        throw new Error("Não foi possível conectar à API. Verifique se o backend está em execução.");
    }

    // 401 = token inválido/expirado: encerra a sessão e volta ao login
    if (resposta.status === 401) {
        console.warn("Sessão expirada ou inválida. Redirecionando para o login.");
        await auth.signOut();
        irParaLogin();
    }

    return resposta;
}

// Lê a mensagem de erro que o backend devolveu ({ error, details })
async function lerErro(resposta, padrao) {
    try {
        const corpo = await resposta.json();
        if (corpo.details && corpo.details.length) {
            return corpo.details.map((d) => d.mensagem).join(" | ");
        }
        return corpo.error || padrao;
    } catch {
        return padrao;
    }
}

// Chama a API e já devolve o JSON. Se der erro, lança Error com a mensagem do backend.
async function apiJson(caminho, opcoes = {}, mensagemPadrao = "Erro ao comunicar com o servidor") {
    const resposta = await apiFetch(caminho, opcoes);
    if (!resposta.ok) {
        throw new Error(await lerErro(resposta, mensagemPadrao));
    }
    return resposta.json();
}

// Atalho para enviar JSON (POST/PUT/PATCH)
function corpoJson(metodo, dados) {
    return {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
    };
}

// Mostra uma notificação no canto da tela. tipo: success | danger | warning | info
function notificar(mensagem, tipo = "success") {
    let container = document.getElementById("toastContainer");
    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        container.className = "toast-container position-fixed top-0 end-0 p-3";
        container.style.zIndex = 2000;
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast align-items-center text-bg-${tipo} border-0`;
    toast.setAttribute("role", "alert");
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body"></div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>`;
    toast.querySelector(".toast-body").textContent = mensagem; // textContent evita injeção de HTML
    container.appendChild(toast);

    toast.addEventListener("hidden.bs.toast", () => toast.remove());
    new bootstrap.Toast(toast, { delay: 4500 }).show();
}

// Converte caracteres especiais para que textos do banco não virem HTML (proteção contra XSS)
function escapeHtml(valor) {
    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Datas "só dia" (ex.: data de aquisição) são salvas em UTC; exibimos sem fuso para não mudar o dia
function formatarDataDia(valor) {
    return valor ? new Date(valor).toLocaleDateString("pt-BR", { timeZone: "UTC" }) : "-";
}

// Datas com horário (ex.: abertura da OS) no fuso local
function formatarData(valor) {
    return valor ? new Date(valor).toLocaleDateString("pt-BR") : "-";
}

// Converte "2025-01-31T00:00:00.000Z" em "2025-01-31" (valor do <input type="date">)
function paraInputDate(valor) {
    return valor ? String(valor).slice(0, 10) : "";
}

// Textos e cores (classes do Bootstrap) de cada status/prioridade
const STATUS_EQUIPAMENTO_UI = {
    ATIVO: { texto: "Ativo", classe: "bg-success" },
    EM_MANUTENCAO: { texto: "Em manutenção", classe: "bg-warning text-dark" },
    INATIVO: { texto: "Inativo", classe: "bg-secondary" }
};

const STATUS_OS_UI = {
    ABERTA: { texto: "Aberta", classe: "bg-primary" },
    EM_ANDAMENTO: { texto: "Em andamento", classe: "bg-warning text-dark" },
    CONCLUIDA: { texto: "Concluída", classe: "bg-success" },
    CANCELADA: { texto: "Cancelada", classe: "bg-secondary" }
};

const PRIORIDADE_UI = {
    ALTA: { texto: "Alta", classe: "bg-danger" },
    MEDIA: { texto: "Média", classe: "bg-warning text-dark" },
    BAIXA: { texto: "Baixa", classe: "bg-info text-dark" }
};

const TIPO_OS_UI = {
    PREVENTIVA: { texto: "Preventiva", classe: "bg-info text-dark" },
    CORRETIVA: { texto: "Corretiva", classe: "bg-dark" }
};

// Gera o HTML de um badge a partir de um dos mapas acima
function badge(mapa, chave) {
    const item = mapa[chave] || { texto: chave || "-", classe: "bg-secondary" };
    return `<span class="badge ${item.classe}">${escapeHtml(item.texto)}</span>`;
}

// Linha de tabela para "nenhum registro" / "carregando"
function linhaMensagem(colunas, texto) {
    return `<tr><td colspan="${colunas}" class="text-center text-muted py-4">${escapeHtml(texto)}</td></tr>`;
}

// Preenche um <select> com uma lista de itens
function preencherSelect(select, itens, textoPadrao, rotulo) {
    if (!select) return;
    select.innerHTML = `<option value="">${escapeHtml(textoPadrao)}</option>`;
    itens.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = rotulo(item);
        select.appendChild(option);
    });
}

// Desabilita o botão enquanto a requisição acontece (evita clique duplo)
async function comBotaoCarregando(botao, acao) {
    if (!botao) return acao();
    const textoOriginal = botao.innerHTML;
    botao.disabled = true;
    botao.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>Aguarde...`;
    try {
        return await acao();
    } finally {
        botao.disabled = false;
        botao.innerHTML = textoOriginal;
    }
}
