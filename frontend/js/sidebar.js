// Páginas que somente o Administrador pode acessar
const PAGINAS_ADMIN = ["categories.html", "locations.html", "technicians.html"];

// Esconde o conteúdo até confirmar o login (evita "piscar" a tela para quem não está logado)
document.body.classList.add("carregando");

// Retorna true se o usuário logado for administrador
function ehAdmin(usuario) {
    return usuario && usuario.cargo === "ADMIN";
}

// Esconde itens marcados com data-admin-only e links do menu para páginas de ADMIN
function aplicarPermissoes(usuario) {
    if (ehAdmin(usuario)) return;

    document.querySelectorAll("[data-admin-only]").forEach((el) => el.classList.add("d-none"));

    document.querySelectorAll(".sidebar .nav-link").forEach((link) => {
        const destino = link.getAttribute("href") || "";
        if (PAGINAS_ADMIN.some((p) => destino.endsWith(p))) link.classList.add("d-none");
    });
}

// Adiciona no menu: nome do usuário, perfil e botão "Sair"
function montarRodapeSidebar(usuario) {
    const sidebar = document.querySelector(".sidebar");
    if (!sidebar) return;

    const perfil = ehAdmin(usuario) ? "Administrador" : "Técnico";
    const bloco = document.createElement("div");
    bloco.className = "sidebar-user";
    bloco.innerHTML = `
        <div class="small text-white-50">Logado como</div>
        <div class="fw-semibold text-truncate" title="${escapeHtml(usuario.email)}">${escapeHtml(usuario.nome)}</div>
        <span class="badge ${ehAdmin(usuario) ? "bg-warning text-dark" : "bg-info text-dark"} mb-2">${perfil}</span>
        <button type="button" id="btnLogout" class="btn btn-outline-light btn-sm w-100">Sair</button>`;
    sidebar.appendChild(bloco);

    // Logout: encerra a sessão no Firebase e volta para o login
    document.getElementById("btnLogout").addEventListener("click", async () => {
        try {
            await auth.signOut();
            console.log("Logout realizado");
        } finally {
            window.location.href = "login.html";
        }
    });
}

// Botão ☰: no computador recolhe o menu; no celular abre/fecha a lista de links
function configurarBotaoMenu() {
    const btnSidebar = document.getElementById("btnSidebar");
    const sidebar = document.querySelector(".sidebar");
    if (!btnSidebar || !sidebar) return;

    btnSidebar.addEventListener("click", () => {
        if (window.matchMedia("(max-width: 767.98px)").matches) {
            sidebar.classList.toggle("open");
        } else {
            sidebar.classList.toggle("collapsed");
        }
    });
}

// Fluxo principal: roda assim que a página abre
const sessao = (async () => {
    configurarBotaoMenu();

    // 1) Existe usuário logado no Firebase?
    const userFirebase = await authReady;
    if (!userFirebase) {
        console.warn("Usuário não autenticado. Redirecionando para o login.");
        irParaLogin();
        return new Promise(() => {}); // nunca resolve: a página não carrega dados
    }

    // 2) Busca o perfil no backend
    let usuario;
    try {
        usuario = await apiJson("/me", {}, "Não foi possível carregar o usuário");
    } catch (error) {
        console.error("Erro ao carregar o usuário logado:", error);
        document.body.classList.remove("carregando");
        notificar(error.message, "danger");
        return new Promise(() => {});
    }

    // 3) Página exclusiva de ADMIN acessada por Técnico -> volta ao Dashboard
    const perfilExigido = document.body.dataset.requiredRole;
    if (perfilExigido && usuario.cargo !== perfilExigido) {
        console.warn("Acesso negado a esta página para o perfil", usuario.cargo);
        window.location.href = "dashboard.html";
        return new Promise(() => {});
    }

    // 4) Ajusta a tela conforme o perfil e libera a visualização
    aplicarPermissoes(usuario);
    montarRodapeSidebar(usuario);
    document.body.classList.remove("carregando");

    console.log(`Sessão iniciada: ${usuario.email} (${usuario.cargo})`);
    return usuario;
})();
