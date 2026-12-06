(() => {
    const equipamentoSelect = document.getElementById("equipamento");
    const tabela = document.getElementById("historicoManutencoes");
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");

    const COLUNAS = 7;
    let historico = [];

    // Preenche o select com todos os equipamentos
    async function carregarEquipamentos() {
        try {
            const equipamentos = await apiJson("/equipamentos", {}, "Erro ao carregar equipamentos");
            preencherSelect(equipamentoSelect, equipamentos, "Todos os equipamentos", (e) => `${e.nome} (${e.patrimonio})`);
        } catch (error) {
            console.error("Erro ao carregar equipamentos:", error);
            notificar(error.message, "danger");
        }
    }

    // GET /ordens/historico (todos) ou /ordens/historico/:equipamentoId
    async function carregarHistorico(equipamentoId = "") {
        tabela.innerHTML = linhaMensagem(COLUNAS, "Carregando...");
        try {
            const caminho = equipamentoId ? `/ordens/historico/${equipamentoId}` : "/ordens/historico";
            historico = await apiJson(caminho, {}, "Erro ao carregar histórico");
            aplicarPesquisa();
        } catch (error) {
            console.error("Erro ao carregar histórico:", error);
            tabela.innerHTML = linhaMensagem(COLUNAS, error.message);
        }
    }

    function renderizar(lista) {
        if (!lista.length) {
            tabela.innerHTML = linhaMensagem(COLUNAS, "Nenhuma manutenção registrada.");
            return;
        }
        tabela.innerHTML = lista.map((h) => {
            const os = h.ordemServico || {};
            return `
                <tr>
                    <td>${formatarData(h.data)}</td>
                    <td>${escapeHtml(h.equipamento ? `${h.equipamento.nome} (${h.equipamento.patrimonio})` : "-")}</td>
                    <td class="texto-longo">${escapeHtml(os.descricao || "-")}</td>
                    <td class="texto-longo">${escapeHtml(h.observacoes)}</td>
                    <td>${escapeHtml(os.tecnico ? os.tecnico.nome : "-")}</td>
                    <td>${os.tipo ? badge(TIPO_OS_UI, os.tipo) : "-"}</td>
                    <td>${os.prioridade ? badge(PRIORIDADE_UI, os.prioridade) : "-"}</td>
                </tr>`;
        }).join("");
    }

    // Pesquisa por texto em descrição, observação, técnico e equipamento
    function aplicarPesquisa() {
        const termo = searchInput.value.trim().toLowerCase();
        renderizar(historico.filter((h) => {
            const os = h.ordemServico || {};
            return [h.observacoes, os.descricao, os.tecnico && os.tecnico.nome, h.equipamento && h.equipamento.nome]
                .join(" ").toLowerCase().includes(termo);
        }));
    }

    equipamentoSelect.addEventListener("change", () => {
        // Mantém o filtro na URL (permite recarregar/compartilhar o link)
        const url = new URL(window.location.href);
        if (equipamentoSelect.value) url.searchParams.set("equipamento", equipamentoSelect.value);
        else url.searchParams.delete("equipamento");
        history.replaceState(null, "", url);

        carregarHistorico(equipamentoSelect.value);
    });

    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        aplicarPesquisa();
    });

    sessao.then(async () => {
        await carregarEquipamentos();
        // Se veio da tela de equipamentos, já seleciona o equipamento
        const idDaUrl = new URLSearchParams(window.location.search).get("equipamento") || "";
        if (idDaUrl) equipamentoSelect.value = idDaUrl;
        carregarHistorico(equipamentoSelect.value);
    });
})();
