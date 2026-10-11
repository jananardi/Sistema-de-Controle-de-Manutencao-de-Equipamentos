let equipment = JSON.parse(localStorage.getItem("equipment"));

if (!equipment || equipment.length === 0) {
    equipment = [
        {
            id: 1,
            nome: "Torno CNC",
            patrimonio: "PAT-00123",
            categoria: "Usinagem",
            local: "Oficina 02",
            dataAquisicao: "15/03/2024",
            status: "ativo"
        },
        {
            id: 2,
            nome: "Compressor de Ar",
            patrimonio: "PAT-00456",
            categoria: "Pneumática",
            local: "Galpão Principal",
            dataAquisicao: "10/01/2023",
            status: "manutencao"
        }
    ];

    localStorage.setItem("equipment", JSON.stringify(equipment));
}

const categoriaSelect = document.getElementById("categoria");
const localSelect = document.getElementById("local");

const formCadastro = document.getElementById("formCadastro");
const listaEquipment = document.getElementById("listaEquipment");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");


function equipmentTableRender(lista) {

    listaEquipment.innerHTML = "";

    lista.forEach(equipment => {

        const row = document.createElement("tr");

        let statusTexto = "";
        let statusClasse = "";

        if (equipment.status === "ativo") {
            statusTexto = "Ativo";
            statusClasse = "bg-success";
        } else if (equipment.status === "manutencao") {
            statusTexto = "Em manutenção";
            statusClasse = "bg-warning text-dark";
        } else {
            statusTexto = "Inativo";
            statusClasse = "bg-secondary";
        }

        row.innerHTML = `
            <td>${equipment.nome}</td>
            <td>${equipment.patrimonio}</td>
            <td>${equipment.categoria}</td>
            <td>${equipment.local}</td>
            <td>${equipment.dataAquisicao}</td>

            <td>
                <span class="badge ${statusClasse}">
                    ${statusTexto}
                </span>
            </td>

            <td>Sem foto</td>

            <td>
                <button class="btn btn-sm btn-outline-primary">
                    Editar
                </button>

                <button 
                    class="btn btn-sm btn-outline-danger"
                    onclick="equipmentExcluir(${equipment.id})">
                    Excluir
                </button>
            </td>
        `;

        listaEquipment.appendChild(row);
    });
}


equipmentTableRender(equipment);

formCadastro.addEventListener("submit", function(event) {

    event.preventDefault();

    const nome = document.getElementById("nome").value;
    const patrimonio = document.getElementById("patrimonio").value;
    const categoria = document.getElementById("categoria").value;
    const local = document.getElementById("local").value;
    const dataAquisicao = document.getElementById("dataAquisicao").value;
    const status = document.getElementById("status").value;

    if (nome.trim() === "") {
        alert("Informe o nome do equipamento.");
        return;
    }

    const novoEquipment = {
        id: Date.now(),
        nome: nome,
        patrimonio: patrimonio,
        categoria: categoria,
        local: local,
        dataAquisicao: dataAquisicao,
        status: status
    };

    equipment.push(novoEquipment);

    localStorage.setItem(
        "equipment",
        JSON.stringify(equipment)
    );

    equipmentTableRender(equipment);

    formCadastro.reset();

    alert("Equipamento cadastrado com sucesso!");
});

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const termo = searchInput.value.toLowerCase();

    const resultado = equipment.filter(equipment =>
        equipment.nome.toLowerCase().includes(termo)
    );

    equipmentTableRender(resultado);
});

const categorias = JSON.parse(localStorage.getItem("categorias")) || [];
const locais = JSON.parse(localStorage.getItem("locais")) || [];

categorias.forEach(categoria => {

    const option = document.createElement("option");

    option.value = categoria.id;
    option.textContent = categoria.nome;

    categoriaSelect.appendChild(option);
});

locais.forEach(local => {

    const option = document.createElement("option");

    option.value = local.id;
    option.textContent = `${local.logradouro}, ${local.numero}`;

    localSelect.appendChild(option);
});

function equipmentExcluir(id) {

    const index = equipment.findIndex(
        equipment => equipment.id === id
    );

    if (index === -1) {
        console.error("Equipamento não encontrado:", id);
        return;
    }

    equipment.splice(index, 1);

    localStorage.setItem(
        "equipment",
        JSON.stringify(equipment)
    );

    equipmentTableRender(equipment);

    console.log("Equipamento removido:", id);
}