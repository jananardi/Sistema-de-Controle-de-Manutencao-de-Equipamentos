(() => {
    const form = document.getElementById("formOrder");
    const tabela = document.getElementById("listaOrders");
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");
    const filtroStatus = document.getElementById("filtroStatus");
    const equipamentoSelect = document.getElementById("equipamento");
    const tecnicoSelect = document.getElementById("tecnico");
    const btnSalvar = form.querySelector("button[type='submit']");

    // Modal de conclusão (pede a observação do serviço realizado)
    const modalConcluirEl = document.getElementById("modalConcluir");
    const modalConcluir = new bootstrap.Modal(modalConcluirEl);
    const observacaoInput = document.getElementById("observacaoConclusao");
    const btnConfirmarConclusao = document.getElementById("btnConfirmarConclusao");

    const COLUNAS = 8;
    let ordens = [];
    let ordemParaConcluir = null;

    // Selects do formulário (somente Admin)
    async function carregarOpcoes() {
        try {
            const [equipamentos, tecnicos] = await Promise.all([
                apiJson("/equipamentos", {}, "Erro ao carregar equipamentos"),
                apiJson("/tecnicos", {}, "Erro ao carregar técnicos")
            ]);
            // Equipamento inativo não recebe ordem de serviço
            const disponiveis = equipamentos.filter((e) => e.status !== "INATIVO");
            preencherSelect(equipamentoSelect, disponiveis, "Selecione um equipamento", (e) => `${e.nome} (${e.patrimonio})`);
            preencherSelect(tecnicoSelect, tecnicos, "Selecione um técnico", (t) => `${t.nome} - ${t.especialidade}`);
        } catch (error) {
            console.error("Erro ao carregar opções do formulário:", error);
            notificar(error.message, "danger");
        }
    }

    async function carregar() {
        tabela.innerHTML = linhaMensagem(COLUNAS, "Carregando...");
        try {
            ordens = await apiJson("/ordens", {}, "Erro ao carregar ordens de serviço");
            aplicarFiltros();
        } catch (error) {
            console.error("Erro ao carregar ordens:", error);
            tabela.innerHTML = linhaMensagem(COLUNAS, error.message);
        }
    }

    // Botões disponíveis conforme o status atual da ordem
    function botoesAcao(ordem) {
        if (ordem.status === "CONCLUIDA" || ordem.status === "CANCELADA") {
            return `<span class="text-muted small">Finalizada em ${formatarData(ordem.dataConclusao || ordem.dataAbertura)}</span>`;
        }
        return `
            ${ordem.status === "ABERTA"
                ? `<button class="btn btn-sm btn-outline-warning" data-acao="iniciar" data-id="${ordem.id}">Iniciar</button>` : ""}
            <button class="btn btn-sm btn-outline-success" data-acao="concluir" data-id="${ordem.id}">Concluir</button>
            <button class="btn btn-sm btn-outline-secondary" data-acao="cancelar" data-id="${ordem.id}">Cancelar</button>`;
    }

    function renderizar(lista) {
        if (!lista.length) {
            tabela.innerHTML = linhaMensagem(COLUNAS, "Nenhuma ordem de serviço encontrada.");
            return;
        }
        tabela.innerHTML = lista.map((o) => `
            <tr>
                <td>${escapeHtml(o.equipamento ? `${o.equipamento.nome} (${o.equipamento.patrimonio})` : "-")}</td>
                <td>${escapeHtml(o.tecnico ? o.tecnico.nome : "-")}</td>
                <td class="texto-longo">${escapeHtml(o.descricao)}</td>
                <td>${badge(TIPO_OS_UI, o.tipo)}</td>
                <td>${badge(PRIORIDADE_UI, o.prioridade)}</td>
                <td>${formatarData(o.dataAbertura)}</td>
                <td>${badge(STATUS_OS_UI, o.status)}</td>
                <td class="text-nowrap">${botoesAcao(o)}</td>
            </tr>`).join("");
    }

    // Aplica a pesquisa por texto e o filtro de status
    function aplicarFiltros() {
        const termo = searchInput.value.trim().toLowerCase();
        const status = filtroStatus ? filtroStatus.value : "";
        renderizar(ordens.filter((o) => {
            const texto = [o.descricao, o.equipamento && o.equipamento.nome, o.equipamento && o.equipamento.patrimonio, o.tecnico && o.tecnico.nome]
                .join(" ").toLowerCase();
            return texto.includes(termo) && (!status || o.status === status);
        }));
    }

    // PATCH /ordens/:id/status
    async function alterarStatus(id, status, observacao = "") {
        try {
            await apiJson(`/ordens/${id}/status`, corpoJson("PATCH", { status, observacao }), "Erro ao alterar status");
            notificar(`Ordem ${STATUS_OS_UI[status].texto.toLowerCase()}.`);
            await carregar();
        } catch (error) {
            console.error("Erro ao alterar status da OS:", error);
            notificar(error.message, "danger");
        }
    }

    // Abrir nova ordem (Admin)
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const dados = {
            equipamentoId: equipamentoSelect.value,
            tecnicoId: tecnicoSelect.value,
            descricao: document.getElementById("descricao").value.trim(),
            prioridade: document.getElementById("prioridade").value,
            tipo: document.getElementById("tipo").value
        };

        if (!dados.equipamentoId || !dados.tecnicoId || dados.descricao.length < 5) {
            console.warn("Formulário de OS incompleto:", dados);
            notificar("Selecione equipamento e técnico e descreva o serviço (mínimo 5 caracteres).", "warning");
            return;
        }

        await comBotaoCarregando(btnSalvar, async () => {
            try {
                await apiJson("/ordens", corpoJson("POST", dados), "Erro ao abrir ordem de serviço");
                notificar("Ordem de serviço aberta. O equipamento agora está em manutenção.");
                form.reset();
                await Promise.all([carregar(), carregarOpcoes()]);
            } catch (error) {
                console.error("Erro ao abrir OS:", error);
                notificar(error.message, "danger");
            }
        });
    });

    // Cliques nos botões da tabela
    tabela.addEventListener("click", (event) => {
        const botao = event.target.closest("button[data-acao]");
        if (!botao) return;
        const id = botao.dataset.id;

        if (botao.dataset.acao === "iniciar") alterarStatus(id, "EM_ANDAMENTO");

        if (botao.dataset.acao === "cancelar" && confirm("Deseja cancelar esta ordem de serviço?")) {
            alterarStatus(id, "CANCELADA");
        }

        if (botao.dataset.acao === "concluir") {
            ordemParaConcluir = id;
            observacaoInput.value = "";
            modalConcluir.show();
        }
    });

    // Confirmação no modal de conclusão
    btnConfirmarConclusao.addEventListener("click", async () => {
        if (!ordemParaConcluir) return;
        await comBotaoCarregando(btnConfirmarConclusao, async () => {
            await alterarStatus(ordemParaConcluir, "CONCLUIDA", observacaoInput.value.trim());
        });
        ordemParaConcluir = null;
        modalConcluir.hide();
    });

    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        aplicarFiltros();
    });
    if (filtroStatus) filtroStatus.addEventListener("change", aplicarFiltros);

    sessao.then((usuario) => {
        if (ehAdmin(usuario)) carregarOpcoes();
        carregar();
    });
})();
