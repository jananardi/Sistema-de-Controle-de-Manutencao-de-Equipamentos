let locais = JSON.parse(localStorage.getItem("locais"));

if (!locais || locais.length === 0) {
    locais = [
        {
            id: 1,
            logradouro: "Av. Paulista",
            numero: "1578",
            bairro: "Bela Vista",
            cidade: "São Paulo",
            estado: "SP"
        },
        {
            id: 2,
            logradouro: "Rua das Indústrias",
            numero: "500",
            bairro: "Distrito Industrial",
            cidade: "Chapecó",
            estado: "SC"
        }
    ];

    localStorage.setItem("locais", JSON.stringify(locais));
}

const formLocal = document.getElementById("formLocal");
const listaLocais = document.getElementById("listaLocais");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");


function salvarLocais() {
    localStorage.setItem("locais", JSON.stringify(locais));
}


function locaisTableRender(lista) {

    listaLocais.innerHTML = "";

    lista.forEach(local => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${local.logradouro}</td>
            <td>${local.numero}</td>
            <td>${local.bairro}</td>
            <td>${local.cidade}</td>
            <td>${local.estado}</td>

            <td>
                <button class="btn btn-sm btn-outline-primary">
                    Editar
                </button>

                <button
                    class="btn btn-sm btn-outline-danger"
                    onclick="localExcluir(${local.id})">
                    Excluir
                </button>
            </td>
        `;

        listaLocais.appendChild(row);
    });
}

locaisTableRender(locais);


formLocal.addEventListener("submit", function(event) {

    event.preventDefault();

    const novoLocal = {
        id: Date.now(),
        cep: document.getElementById("cep").value,
        logradouro: document.getElementById("logradouro").value,
        numero: document.getElementById("numero").value,
        complemento: document.getElementById("complemento").value,
        bairro: document.getElementById("bairro").value,
        cidade: document.getElementById("cidade").value,
        estado: document.getElementById("estado").value
    };

    if (novoLocal.logradouro.trim() === "") {
        alert("Informe o logradouro.");
        return;
    }

    locais.push(novoLocal);

    salvarLocais();

    locaisTableRender(locais);

    formLocal.reset();
});

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const termo = searchInput.value.toLowerCase();

    const resultado = locais.filter(local =>
        local.logradouro.toLowerCase().includes(termo)
    );

    locaisTableRender(resultado);
});

function localExcluir(id) {

    const index = locais.findIndex(
        local => local.id === id
    );

    if (index === -1) {
        return;
    }

    locais.splice(index, 1);

    salvarLocais();

    locaisTableRender(locais);
}