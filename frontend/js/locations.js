let locations = JSON.parse(localStorage.getItem("locations"));

if (!locations || locations.length === 0) {
    locations = [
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

    localStorage.setItem("locations", JSON.stringify(locations));
}

const formLocations = document.getElementById("formLocations");
const listaLocations = document.getElementById("listaLocations");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");


function salvarLocations() {
    localStorage.setItem("locations", JSON.stringify(locations));
}

function locationsTableRender(lista) {

    listaLocations.innerHTML = "";

    lista.forEach(location => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${location.logradouro}</td>
            <td>${location.numero}</td>
            <td>${location.bairro}</td>
            <td>${location.cidade}</td>
            <td>${location.estado}</td>

            <td>
                <button class="btn btn-sm btn-outline-primary">
                    Editar
                </button>

                <button
                    class="btn btn-sm btn-outline-danger"
                    onclick="locationExcluir(${location.id})">
                    Excluir
                </button>
            </td>
        `;

        listaLocations.appendChild(row);
    });
}

locationsTableRender(locations);


formLocations.addEventListener("submit", function(event) {

    event.preventDefault();

    const novoLocation = {
        id: Date.now(),
        cep: document.getElementById("cep").value,
        logradouro: document.getElementById("logradouro").value,
        numero: document.getElementById("numero").value,
        complemento: document.getElementById("complemento").value,
        bairro: document.getElementById("bairro").value,
        cidade: document.getElementById("cidade").value,
        estado: document.getElementById("estado").value
    };

    if (novoLocation.logradouro.trim() === "") {
        alert("Informe o logradouro.");
        return;
    }

    locations.push(novoLocation);

    salvarLocations();

    locationsTableRender(locations);

    formLocations.reset();
});

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const termo = searchInput.value.toLowerCase();

    const resultado = locations.filter(location =>
        location.logradouro.toLowerCase().includes(termo)
    );

    locationsTableRender(resultado);
});

function locationExcluir(id) {

    const index = locations.findIndex(
        location => location.id === id
    );

    if (index === -1) {
        return;
    }

    locations.splice(index, 1);

    salvarLocations();

    locationsTableRender(locations);
}