const equipamentoSelect = document.getElementById("equipamento");
const historicoManutencoes = document.getElementById("historicoManutencoes");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

const equipamentos = JSON.parse(localStorage.getItem("equipamentos")) || [];

equipamentos.forEach(equipamento => {

    const option = document.createElement("option");

    option.value = equipamento.id;
    option.textContent = `${equipamento.nome} (${equipamento.patrimonio})`;

    equipamentoSelect.appendChild(option);
});

const ordens = JSON.parse(localStorage.getItem("ordens")) || [];

const exemplosHistorico = [
    {
        id: 1,
        equipamento: "Torno CNC (PAT-00123)",
        tecnico: "Carlos Eduardo",
        descricao: "Substituição de correia dentada e alinhamento de guias",
        prioridade: "alta",
        data: "20/09/2026",
        status: "concluida"
    },
    {
        id: 2,
        equipamento: "Compressor de Ar (PAT-00456)",
        tecnico: "Mariana Silva",
        descricao: "Troca preventiva de óleo lubrificante e limpeza geral",
        prioridade: "baixa",
        data: "15/07/2026",
        status: "concluida"
    },
    {
        id: 3,
        equipamento: "Fresadora Universal (PAT-00789)",
        tecnico: "Roberto Lima",
        descricao: "Reparo de cabo elétrico rompido no painel de comando",
        prioridade: "media",
        data: "03/05/2026",
        status: "concluida"
    }
];

let historico = ordens.filter(ordem =>
    ordem.status === "concluida"
);

if (historico.length === 0) {
    historico = exemplosHistorico;
}

function historicoTableRender(lista) {

    historicoManutencoes.innerHTML = "";

    lista.forEach(ordem => {

        const row = document.createElement("tr");

        let prioridadeTexto = "";
        let prioridadeClasse = "";

        if (ordem.prioridade === "alta") {
            prioridadeTexto = "Alta";
            prioridadeClasse = "bg-danger";

        } else if (ordem.prioridade === "media") {
            prioridadeTexto = "Média";
            prioridadeClasse = "bg-warning text-dark";

        } else {
            prioridadeTexto = "Baixa";
            prioridadeClasse = "bg-info text-dark";
        }


        row.innerHTML = `
            <td>${ordem.data}</td>

            <td>${ordem.descricao}</td>

            <td>${ordem.tecnico}</td>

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

historicoTableRender(historico);

equipamentoSelect.addEventListener("change", function() {

    const equipamentoId = equipamentoSelect.value;

    if (equipamentoId === "") {
        historicoTableRender(historico);
        return;
    }

    const equipamento = equipamentos.find(
        equipamento => equipamento.id == equipamentoId
    );

    if (!equipamento) {
        historicoTableRender([]);
        return;
    }

    const resultado = historico.filter(ordem =>
        ordem.equipamento.includes(equipamento.nome)
    );

    historicoTableRender(resultado);
});

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const termo = searchInput.value.toLowerCase();

    const resultado = historico.filter(ordem =>
        ordem.equipamento.toLowerCase().includes(termo) ||
        ordem.tecnico.toLowerCase().includes(termo) ||
        ordem.descricao.toLowerCase().includes(termo)
    );

    historicoTableRender(resultado);
});