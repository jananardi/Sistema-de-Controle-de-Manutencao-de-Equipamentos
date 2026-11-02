const API_BASE_URL = "http://localhost:3000/api";

const equipamentoSelect = document.getElementById("equipamento");
const historicoManutencoes = document.getElementById("historicoManutencoes");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

let historicosCompletos = [];

async function carregarEquipamentosSelect() {
    if (!equipamentoSelect) return;
    try {
        const response = await fetch(`${API_BASE_URL}/equipamentos`);
        if (!response.ok) throw new Error("Erro ao carregar equipamentos");

        const equipamentos = await response.json();
        equipamentoSelect.innerHTML = '<option value="">Todos os Equipamentos</option>';

        equipamentos.forEach(equipamento => {
            const option = document.createElement("option");
            option.value = equipamento.id;
            option.textContent = `${equipamento.nome} (${equipamento.patrimonio})`;
            equipamentoSelect.appendChild(option);
        });
    } catch (error) {
        console.error("Erro ao carregar lista de equipamentos:", error);
    }
}

async function carregarHistorico(equipamentoId = "") {
    try {
        let url = `${API_BASE_URL}/ordens`;

        if (equipamentoId) {
            url = `${API_BASE_URL}/ordens/historico/${equipamentoId}`;
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error("Erro ao carregar histórico");

        const dados = await response.json();

        if (!equipamentoId) {
            historicosCompletos = dados.filter(os => os.status === "CONCLUIDA");
        } else {
            historicosCompletos = dados.map(item => ({
                data: item.data,
                descricao: item.observacoes || (item.ordemServico ? item.ordemServico.descricao : '-'),
                tecnico: item.ordemServico && item.ordemServico.tecnico ? item.ordemServico.tecnico.nome : 'Técnico responsável',
                prioridade: item.ordemServico ? item.ordemServico.prioridade : 'MEDIA',
                equipamentoNome: item.equipamento ? item.equipamento.nome : ''
            }));
        }

        historyTableRender(historicosCompletos);
    } catch (error) {
        console.error("Erro ao buscar histórico:", error);
    }
}

function historyTableRender(lista) {
    if (!historicoManutencoes) return;
    historicoManutencoes.innerHTML = "";

    if (lista.length === 0) {
        historicoManutencoes.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted">Nenhum histórico de manutenção encontrado.</td>
            </tr>
        `;
        return;
    }

    lista.forEach(ordem => {
        const row = document.createElement("tr");

        let prioridadeTexto = "Média";
        let prioridadeClasse = "bg-warning text-dark";

        const prioUpper = (ordem.prioridade || '').toUpperCase();
        if (prioUpper === "ALTA") {
            prioridadeTexto = "Alta";
            prioridadeClasse = "bg-danger";
        } else if (prioUpper === "BAIXA") {
            prioridadeTexto = "Baixa";
            prioridadeClasse = "bg-info text-dark";
        }

        const dataFormatada = ordem.data || ordem.dataAbertura 
            ? new Date(ordem.data || ordem.dataAbertura).toLocaleDateString('pt-BR') 
            : '-';

        const nomeTecnico = ordem.tecnico 
            ? (typeof ordem.tecnico === 'object' ? ordem.tecnico.nome : ordem.tecnico) 
            : 'Técnico Responsável';

        row.innerHTML = `
            <td>${dataFormatada}</td>
            <td>${ordem.descricao || ordem.observacoes}</td>
            <td>${nomeTecnico}</td>
            <td>
                <span class="badge ${prioridadeClasse}">
                    ${prioridadeTexto}
                </span>
            </td>
            <td>
                <span class="badge bg-success">
                    Concluída
                </span>
            </td>
        `;

        historicoManutencoes.appendChild(row);
    });
}

if (equipamentoSelect) {
    equipamentoSelect.addEventListener("change", function() {
        const equipamentoId = equipamentoSelect.value;
        carregarHistorico(equipamentoId);
    });
}

if (searchForm) {
    searchForm.addEventListener("submit", function(event) {
        event.preventDefault();
        const termo = searchInput.value.toLowerCase();

        const resultado = historicosCompletos.filter(item => {
            const desc = (item.descricao || item.observacoes || '').toLowerCase();
            const tec = (typeof item.tecnico === 'object' ? item.tecnico.nome : item.tecnico || '').toLowerCase();
            const eq = (item.equipamento ? item.equipamento.nome : item.equipamentoNome || '').toLowerCase();

            return desc.includes(termo) || tec.includes(termo) || eq.includes(termo);
        });

        historyTableRender(resultado);
    });
}

carregarEquipamentosSelect();
carregarHistorico();