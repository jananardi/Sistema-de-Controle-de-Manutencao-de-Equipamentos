const API_URL = "http://localhost:3000/api/locais";

const formLocations = document.getElementById("formLocations");
const listaLocations = document.getElementById("listaLocations");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

let locations = [];

async function carregarLocais() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Erro ao carregar locais");
        locations = await response.json();
        locationsTableRender(locations);
    } catch (error) {
        console.error("Erro no GET de locais:", error);
    }
}

function locationsTableRender(lista) {
    listaLocations.innerHTML = "";

    lista.forEach(location => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${location.nome || '-'}</td>
            <td>${location.cep || '-'}</td>
            <td>${location.logradouro || '-'}</td>
            <td>${location.bairro || '-'}</td>
            <td>${location.cidade || '-'}</td>
            <td>${location.uf || '-'}</td>
            <td>
                <button class="btn btn-sm btn-outline-danger" onclick="locationExcluir('${location.id}')">
                    Excluir
                </button>
            </td>
        `;

        listaLocations.appendChild(row);
    });
}

formLocations.addEventListener("submit", async function(event) {
    event.preventDefault();

    const novoLocation = {
        nome: document.getElementById("nome") ? document.getElementById("nome").value : "Local Principal",
        cep: document.getElementById("cep").value,
        logradouro: document.getElementById("logradouro").value,
        bairro: document.getElementById("bairro").value,
        cidade: document.getElementById("cidade").value,
        uf: document.getElementById("uf") ? document.getElementById("uf").value : document.getElementById("estado").value
    };

    if (!novoLocation.logradouro.trim() || !novoLocation.cep.trim()) {
        alert("Preencha o CEP e o Logradouro.");
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(novoLocation)
        });

        if (!response.ok) throw new Error("Erro ao salvar o local");

        await carregarLocais();
        formLocations.reset();
    } catch (error) {
        console.error("Erro no POST de local:", error);
        alert("Erro ao cadastrar local no servidor.");
    }
});

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const termo = searchInput.value.toLowerCase();

    const resultado = locations.filter(location =>
        (location.logradouro && location.logradouro.toLowerCase().includes(termo)) ||
        (location.nome && location.nome.toLowerCase().includes(termo)) ||
        (location.cidade && location.cidade.toLowerCase().includes(termo))
    );

    locationsTableRender(resultado);
});

async function locationExcluir(id) {
    if (!confirm("Deseja realmente excluir este local?")) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Erro ao excluir local");

        await carregarLocais();
    } catch (error) {
        console.error("Erro no DELETE de local:", error);
        alert("Não foi possível excluir o local.");
    }
}

document.getElementById('cep').addEventListener('blur', async (e) => {
    const cep = e.target.value.replace(/\D/g, '');
    if (cep.length === 8) {
        try {
            const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            const data = await res.json();
            if (!data.erro) {
                document.getElementById('logradouro').value = data.logradouro;
                document.getElementById('bairro').value = data.bairro;
                document.getElementById('cidade').value = data.localidade;
                
                const ufInput = document.getElementById('uf') || document.getElementById('estado');
                if (ufInput) ufInput.value = data.uf;
            }
        } catch (error) {
            console.error("Erro ao buscar CEP no ViaCEP:", error);
        }
    }
});

carregarLocais();