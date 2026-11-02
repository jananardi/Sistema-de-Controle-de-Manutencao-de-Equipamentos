const API_URL = "http://localhost:3000/api";

const activeTotal = document.querySelector("#activesTotal");
const preventiveTotal = document.querySelector("#preventiveTotal");
const maintenanceEquipmentsTotal = document.querySelector("#maintenanceEquipmentsTotal");
const equipmentsTable = document.querySelector("#equipmentsTable");
const searchInput = document.getElementById("searchInput");
const btnNewEquipment = document.getElementById("btnNewEquipment");
const modalElement = document.getElementById("equipmentModal");
const searchForm = document.getElementById("searchForm");
const btnSave = document.getElementById("btnSaveEquipment");

const modal = modalElement ? new bootstrap.Modal(modalElement) : null;

let equipmentsList = [];

async function dashboardRefresh() {
    try {
        const response = await fetch(`${API_URL}/dashboard`);
        if (!response.ok) throw new Error("Erro ao buscar indicadores");
        
        const data = await response.json();
        
        if (activeTotal) activeTotal.textContent = data.equipamentosAtivos || 0;
        if (maintenanceEquipmentsTotal) maintenanceEquipmentsTotal.textContent = data.equipamentosManutencao || 0;
        if (preventiveTotal) preventiveTotal.textContent = data.manutencoesPreventivas || 0;
    } catch (error) {
        console.error("Erro ao carregar Dashboard:", error);
    }
}

async function carregarEquipamentos(termoBusca = "") {
    try {
        const url = termoBusca 
            ? `${API_URL}/equipamentos?busca=${encodeURIComponent(termoBusca)}` 
            : `${API_URL}/equipamentos`;

        const response = await fetch(url);
        if (!response.ok) throw new Error("Erro ao carregar equipamentos");

        equipmentsList = await response.json();
        equipmentsTableRender(equipmentsList);
    } catch (error) {
        console.error("Erro no GET de equipamentos:", error);
    }
}

function equipmentsTableRender(list) {
    if (!equipmentsTable) return;
    equipmentsTable.innerHTML = "";

    list.forEach(equipment => {
        const row = document.createElement("tr");

        const imgTag = equipment.fotoUrl 
            ? `<img src="${equipment.fotoUrl}" alt="${equipment.nome}" style="width: 40px; height: 40px; object-fit: cover; class="rounded">`
            : `<span class="badge bg-secondary">Sem Foto</span>`;

        row.innerHTML = `
            <td>${imgTag}</td>
            <td>${equipment.nome || '-'}</td>
            <td>${equipment.patrimonio || '-'}</td>
            <td>${equipment.local ? equipment.local.nome : 'Não Informado'}</td>
            <td><span class="badge ${equipment.status === 'ATIVO' ? 'bg-success' : 'bg-warning'}">${equipment.status}</span></td>
            <td>
                <button class="btn btn-sm btn-outline-danger" onclick="equipmentDelete('${equipment.id}')">
                    Excluir
                </button>
            </td>
        `;
        
        equipmentsTable.appendChild(row);
    });
}

if (btnSave) {
    btnSave.addEventListener("click", async function() {
        const equipmentName = document.getElementById("equipmentName");
        const equipmentPatrimony = document.getElementById("equipmentPatrimony");
        const equipmentCategory = document.getElementById("equipmentCategory");
        const equipmentLocation = document.getElementById("equipmentLocation");
        const equipmentPhoto = document.getElementById("equipmentPhoto");

        if (!equipmentName || equipmentName.value.trim() === "") {
            console.warn("Nome do equipamento não informado");
            alert("Informe o nome do equipamento.");
            return;
        } 

        const formData = new FormData();
        formData.append("nome", equipmentName.value);
        formData.append("patrimonio", equipmentPatrimony ? equipmentPatrimony.value : `${Date.now()}-PP`);
        formData.append("dataAquisicao", new Date().toISOString());
        formData.append("status", "ATIVO");
        
        if (equipmentCategory && equipmentCategory.value) formData.append("categoriaId", equipmentCategory.value);
        if (equipmentLocation && equipmentLocation.value) formData.append("localId", equipmentLocation.value);
        if (equipmentPhoto && equipmentPhoto.files[0]) formData.append("foto", equipmentPhoto.files[0]);

        try {
            const response = await fetch(`${API_URL}/equipamentos`, {
                method: "POST",
                body: formData
            });

            if (!response.ok) throw new Error("Erro ao salvar equipamento");

            await carregarEquipamentos();
            await dashboardRefresh();

            if (modal) modal.hide();
            if (equipmentName) equipmentName.value = "";
            if (equipmentPhoto) equipmentPhoto.value = "";
        } catch (error) {
            console.error("Erro no POST de equipamento:", error);
            alert("Erro ao cadastrar equipamento no servidor.");
        }
    });
}

if (searchForm) {
    searchForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const term = searchInput.value.toLowerCase();
        carregarEquipamentos(term);
    });
}

if (btnNewEquipment) {
    btnNewEquipment.addEventListener("click", function(){
        if (modal) modal.show();
    });
}

async function equipmentDelete(id) {
    if (!confirm("Deseja realmente excluir este equipamento?")) return;

    try {
        const response = await fetch(`${API_URL}/equipamentos/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Erro ao excluir equipamento");

        console.log("Equipamento removido:", id);
        await carregarEquipamentos();
        await dashboardRefresh();
    } catch (error) {
        console.error("Erro ao excluir equipamento:", error);
        alert("Não foi possível excluir o equipamento.");
    }
}

dashboardRefresh();
carregarEquipamentos();