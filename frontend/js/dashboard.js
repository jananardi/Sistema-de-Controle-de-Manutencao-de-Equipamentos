(() => {
    const activeTotal = document.getElementById("activesTotal");
    const preventiveTotal = document.getElementById("preventiveTotal");
    const maintenanceTotal = document.getElementById("maintenanceEquipmentsTotal");
    const equipmentsTable = document.getElementById("equipmentsTable");
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");

    // Atualiza os 3 cards de indicadores
    async function carregarIndicadores() {
        try {
            const dados = await apiJson("/dashboard", {}, "Erro ao buscar indicadores");
            activeTotal.textContent = dados.equipamentosAtivos ?? 0;
            maintenanceTotal.textContent = dados.equipamentosManutencao ?? 0;
            preventiveTotal.textContent = dados.manutencoesPreventivas ?? 0;
        } catch (error) {
            console.error("Erro ao carregar indicadores:", error);
            notificar(error.message, "danger");
        }
    }

    // Lista os equipamentos (com pesquisa opcional por nome/patrimônio)
    async function carregarEquipamentos(termo = "") {
        equipmentsTable.innerHTML = linhaMensagem(3, "Carregando...");
        try {
            const query = termo ? `?busca=${encodeURIComponent(termo)}` : "";
            const lista = await apiJson(`/equipamentos${query}`, {}, "Erro ao carregar equipamentos");
            renderizarTabela(lista);
        } catch (error) {
            console.error("Erro ao carregar equipamentos:", error);
            equipmentsTable.innerHTML = linhaMensagem(3, "Não foi possível carregar os equipamentos.");
        }
    }

    // Monta as linhas da tabela
    function renderizarTabela(lista) {
        if (!lista.length) {
            equipmentsTable.innerHTML = linhaMensagem(3, "Nenhum equipamento encontrado.");
            return;
        }
        equipmentsTable.innerHTML = lista.map((eq) => `
            <tr>
                <td>
                    <div class="d-flex align-items-center gap-2">
                        ${eq.fotoUrl
                            ? `<img src="${escapeHtml(eq.fotoUrl)}" alt="" class="foto-mini">`
                            : `<span class="foto-mini foto-vazia">—</span>`}
                        <div>
                            <div class="fw-semibold">${escapeHtml(eq.nome)}</div>
                            <div class="small text-muted">${escapeHtml(eq.patrimonio)}</div>
                        </div>
                    </div>
                </td>
                <td>${escapeHtml(eq.local ? eq.local.nome : "-")}</td>
                <td>${badge(STATUS_EQUIPAMENTO_UI, eq.status)}</td>
            </tr>`).join("");
    }

    // Pesquisa
    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        carregarEquipamentos(searchInput.value.trim());
    });

    // Só carrega os dados depois de confirmar o login (sidebar.js)
    sessao.then(() => {
        carregarIndicadores();
        carregarEquipamentos();
    });
})();
