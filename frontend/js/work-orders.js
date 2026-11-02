const API_BASE_URL = "http://localhost:3000/api";

const formOrder = document.getElementById("formOrder");
const listaOrders = document.getElementById("listaOrders");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const equipamentoSelect = document.getElementById("equipamento");
const tecnicoSelect = document.getElementById("tecnico");

let ordersList = [];

async function carregarEquipamentosSelect() {
    if (!equipamentoSelect) return;
    try {
        const response = await fetch(`${API_BASE_URL}/equipamentos`);
        if (!response.ok) throw new Error("Erro ao carregar equipamentos");

        const equipamentos = await response.json();
        equipamentoSelect.innerHTML = '<option value="">Selecione o Equipamento</option>';

        equipamentos.forEach(equipamento => {
            const option = document.createElement("option");
            option.value = equipamento.id;
            option.textContent = `${equipamento.nome} (${equipamento.patrimonio})`;
            equipamentoSelect.appendChild(option);
        });
    } catch (error) {
        console.error("Erro ao popular select de equipamentos:", error);
    }
}

async function carregarTecnicosSelect() {
    if (!tecnicoSelect) return;
    try {
        const response = await fetch(`${API_BASE_URL}/tecnicos`);
        if (!response.ok) throw new Error("Erro ao carregar técnicos");

        const tecnicos = await response.json();
        tecnicoSelect.innerHTML = '<option value="">Selecione o Técnico</option>';

        tecnicos.forEach(tecnico => {
            const option = document.createElement("option");
            option.value = tecnico.id;
            option.textContent = tecnico.nome;
            tecnicoSelect.appendChild(option);
        });
    } catch (error) {
        console.error("Erro ao popular select de técnicos:", error);
    }
}

async function carregarOrdens() {
    try {
        const response = await fetch(`${API_BASE_URL}/ordens`);
        if (!response.ok) throw new Error("Erro ao carregar ordens de serviço");

        ordersList = await response.json();
        ordersTableRender(ordersList);
    } catch (error) {
        console.error("Erro no GET de ordens de serviço:", error);
    }
}

function ordersTableRender(lista) {
    if (!listaOrders) return;
    listaOrders.innerHTML = "";

    if (lista.length === 0) {
        listaOrders.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted">Nenhuma ordem de serviço cadastrada.</td>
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

        let statusTexto = "Aberta";
        let statusClasse = "bg-secondary";

        const statusUpper = (ordem.status || '').toUpperCase();
        if (statusUpper === "EM_ANDAMENTO" || statusUpper === "ANDAMENTO") {
            statusTexto = "Em andamento";
            statusClasse = "bg-warning text-dark";
        } else if (statusUpper === "CONCLUIDA") {
            statusTexto = "Concluída";
            statusClasse = "bg-success";
        }

        const dataFormatada = ordem.dataAbertura || ordem.data 
            ? new Date(ordem.dataAbertura || ordem.data).toLocaleDateString('pt-BR') 
            : '-';

        const nomeEquipamento = ordem.equipamento 
            ? `${ordem.equipamento.nome} (${ordem.equipamento.patrimonio})` 
            : 'Não informado';

        const nomeTecnico = ordem.tecnico 
            ? ordem.tecnico.nome 
            : 'Não atribuído';

        row.innerHTML = `
            <td>${nomeEquipamento}</td>
            <td>${nomeTecnico}</td>
            <td>${ordem.descricao}</td>
            <td>
                <span class="badge ${prioridadeClasse}">
                    ${prioridadeTexto}
                </span>
            </td>
            <td>${dataFormatada}</td>
            <td>
                <span class="badge ${statusClasse}">
                    ${statusTexto}
                </span>
            </td>
            <td>
                ${ordem.status !== 'CONCLUIDA' ? `
                    <button class="btn btn-sm btn-outline-success me-1" onclick="alterarStatusOS('${ordem.id}', 'CONCLUIDA')">
                        Concluir
                    </button>
                    <button class="btn btn-sm btn-outline-warning me-1" onclick="alterarStatusOS('${ordem.id}', 'EM_ANDAMENTO')">
                        Em Andamento
                    </button>
                ` : '<span class="text-muted small">Finalizada</span>'}
            </td>
        `;

        listaOrders.appendChild(row);
    });
}

if (formOrder) {
    formOrder.addEventListener("submit", async function(event) {
        event.preventDefault();

        const equipamentoId = equipamentoSelect.value;
        const tecnicoId = tecnicoSelect.value;
        const descricao = document.getElementById("descricao").value.trim();
        const prioridade = document.getElementById("prioridade") ? document.getElementById("prioridade").value : "MEDIA";

        if (!equipamentoId || !tecnicoId || !descricao) {
            alert("Preencha o Equipamento, Técnico e Descrição.");
            return;
        }

        const novaOrdem = {
            equipamentoId,
            tecnicoId,
            descricao,
            prioridade: prioridade.toUpperCase()
        };

        try {
            const response = await fetch(`${API_BASE_URL}/ordens`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(novaOrdem)
            });

            if (!response.ok) throw new Error("Erro ao abrir Ordem de Serviço");

            await carregarOrdens();
            formOrder.reset();
            alert("Ordem de Serviço aberta com sucesso!");
        } catch (error) {
            console.error("Erro no POST de ordem de serviço:", error);
            alert("Não foi possível abrir a ordem de serviço.");
        }
    });
}

async function alterarStatusOS(id, novoStatus) {
    let observacao = "";
    if (novoStatus === "CONCLUIDA") {
        observacao = prompt("Informe as observações de conclusão da manutenção:") || "Manutenção concluída com sucesso.";
    }

    try {
        const response = await fetch(`${API_BASE_URL}/ordens/${id}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: novoStatus, observacao })
        });

        if (!response.ok) throw new Error("Erro ao atualizar status");

        await carregarOrdens();
    } catch (error) {
        console.error("Erro ao atualizar status da OS:", error);
        alert("Erro ao alterar o status da Ordem de Serviço.");
    }
}

if (searchForm) {
    searchForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const termo = searchInput.value.toLowerCase();

        const resultado = ordersList.filter(ordem => {
            const eqNome = ordem.equipamento ? ordem.equipamento.nome.toLowerCase() : '';
            const tecNome = ordem.tecnico ? ordem.tecnico.nome.toLowerCase() : '';
            const desc = (ordem.descricao || '').toLowerCase();

            return eqNome.includes(termo) || tecNome.includes(termo) || desc.includes(termo);
        });

        ordersTableRender(resultado);
    });
}

carregarEquipamentosSelect();
carregarTecnicosSelect();
carregarOrdens();