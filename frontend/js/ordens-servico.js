let ordens = JSON.parse(localStorage.getItem("ordens")) || [];

const formOrdem = document.getElementById("formOrdem");
const listaOrdens = document.getElementById("listaOrdens");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

const equipamentoSelect = document.getElementById("equipamento");
const tecnicoSelect = document.getElementById("tecnico");

const equipamentos = JSON.parse(localStorage.getItem("equipamentos")) || [];

equipamentos.forEach(equipamento => {
    const option = document.createElement("option");

    option.value = equipamento.id;
    option.textContent = `${equipamento.nome} (${equipamento.patrimonio})`;

    equipamentoSelect.appendChild(option);
});

const tecnicos = JSON.parse(localStorage.getItem("tecnicos")) || [];

tecnicos.forEach(tecnico => {
    const option = document.createElement("option");

    option.value = tecnico.id;
    option.textContent = tecnico.nome;

    tecnicoSelect.appendChild(option);
});

function salvarOrdens() {
    localStorage.setItem("ordens", JSON.stringify(ordens));
}

function ordensTableRender(lista) {

    listaOrdens.innerHTML = "";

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


        let statusTexto = "";
        let statusClasse = "";

        if (ordem.status === "aberta") {
            statusTexto = "Aberta";
            statusClasse = "bg-secondary";
        } else if (ordem.status === "andamento") {
            statusTexto = "Em andamento";
            statusClasse = "bg-warning text-dark";
        } else {
            statusTexto = "Concluída";
            statusClasse = "bg-success";
        }


        row.innerHTML = `
            <td>${ordem.equipamento}</td>

            <td>${ordem.tecnico}</td>

            <td>${ordem.descricao}</td>

            <td>
                <span class="badge ${prioridadeClasse}">
                    ${prioridadeTexto}
                </span>
            </td>

            <td>${ordem.data}</td>

            <td>
                <span class="badge ${statusClasse}">
                    ${statusTexto}
                </span>
            </td>

            <td>
                <button class="btn btn-sm btn-outline-primary">
                    Editar
                </button>

                <button
                    class="btn btn-sm btn-outline-danger"
                    onclick="ordemExcluir(${ordem.id})">
                    Excluir
                </button>
            </td>
        `;

        listaOrdens.appendChild(row);
    });
}

ordensTableRender(ordens);

formOrdem.addEventListener("submit", function(event) {

    event.preventDefault();

    const equipamentoId = equipamentoSelect.value;
    const tecnicoId = tecnicoSelect.value;
    const descricao = document.getElementById("descricao").value.trim();
    const prioridade = document.getElementById("prioridade").value;
    const data = document.getElementById("data").value;
    const status = document.getElementById("status").value;


    if (equipamentoId === "") {
        alert("Selecione um equipamento.");
        return;
    }

    if (tecnicoId === "") {
        alert("Selecione um técnico.");
        return;
    }

    if (descricao === "") {
        alert("Informe a descrição.");
        return;
    }

    if (prioridade === "") {
        alert("Selecione a prioridade.");
        return;
    }

    if (data === "") {
        alert("Informe a data.");
        return;
    }


    const equipamentoSelecionado =
        equipamentos.find(equipamento => equipamento.id == equipamentoId);

    const tecnicoSelecionado =
        tecnicos.find(tecnico => tecnico.id == tecnicoId);


    const novaOrdem = {

        id: Date.now(),

        equipamento: equipamentoSelecionado
            ? `${equipamentoSelecionado.nome} (${equipamentoSelecionado.patrimonio})`
            : "",

        tecnico: tecnicoSelecionado
            ? tecnicoSelecionado.nome
            : "",

        descricao: descricao,

        prioridade: prioridade,

        data: data,

        status: status
    };


    ordens.push(novaOrdem);

    salvarOrdens();

    ordensTableRender(ordens);

    formOrdem.reset();

    alert("Ordem de serviço cadastrada com sucesso!");
});

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const termo = searchInput.value.toLowerCase();

    const resultado = ordens.filter(ordem =>
        ordem.equipamento.toLowerCase().includes(termo) ||
        ordem.tecnico.toLowerCase().includes(termo) ||
        ordem.descricao.toLowerCase().includes(termo)
    );

    ordensTableRender(resultado);
});

function ordemExcluir(id) {

    const index = ordens.findIndex(
        ordem => ordem.id === id
    );

    if (index === -1) {
        return;
    }

    ordens.splice(index, 1);

    salvarOrdens();

    ordensTableRender(ordens);
}