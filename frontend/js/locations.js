(() => {
    const form = document.getElementById("formLocations");
    const tabela = document.getElementById("listaLocations");
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");
    const btnSalvar = form.querySelector("button[type='submit']");
    const btnCancelar = document.getElementById("btnCancelar");
    const btnBuscarCep = document.getElementById("buscarCep");
    const formTitulo = document.getElementById("formTitulo");
    const cepInput = document.getElementById("cep");

    // Campos do formulário (id do input = nome do campo na API, exceto "estado" -> uf)
    const campo = (id) => document.getElementById(id);

    let locais = [];
    let editandoId = null;

    // ViaCEP Máscara simples: 00000-000
    cepInput.addEventListener("input", () => {
        const numeros = cepInput.value.replace(/\D/g, "").slice(0, 8);
        cepInput.value = numeros.length > 5 ? `${numeros.slice(0, 5)}-${numeros.slice(5)}` : numeros;
    });

    // Consulta https://viacep.com.br/ws/<cep>/json/ e preenche o endereço
    async function buscarCep() {
        const cep = cepInput.value.replace(/\D/g, "");
        if (cep.length !== 8) {
            notificar("Digite um CEP com 8 números.", "warning");
            return;
        }

        await comBotaoCarregando(btnBuscarCep, async () => {
            try {
                const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
                if (!resposta.ok) throw new Error("Falha ao consultar o ViaCEP");
                const dados = await resposta.json();

                // O ViaCEP responde { erro: true } quando o CEP não existe
                if (dados.erro) {
                    console.warn("CEP não encontrado no ViaCEP:", cep);
                    notificar("CEP não encontrado.", "warning");
                    return;
                }

                campo("logradouro").value = dados.logradouro || "";
                campo("bairro").value = dados.bairro || "";
                campo("cidade").value = dados.localidade || "";
                campo("estado").value = dados.uf || "";
                if (!campo("complemento").value) campo("complemento").value = dados.complemento || "";
                console.log("Endereço preenchido pelo ViaCEP:", dados);
                campo("numero").focus();
            } catch (error) {
                console.error("Erro ao buscar CEP no ViaCEP:", error);
                notificar("Não foi possível consultar o CEP. Tente novamente.", "danger");
            }
        });
    }

    btnBuscarCep.addEventListener("click", buscarCep);
    // Busca automática ao sair do campo, se o CEP estiver completo
    cepInput.addEventListener("blur", () => {
        if (cepInput.value.replace(/\D/g, "").length === 8 && !campo("cidade").value) buscarCep();
    });

    // ---------- CRUD ----------
    async function carregar() {
        tabela.innerHTML = linhaMensagem(8, "Carregando...");
        try {
            locais = await apiJson("/locais", {}, "Erro ao carregar locais");
            renderizar(locais);
        } catch (error) {
            console.error("Erro ao carregar locais:", error);
            tabela.innerHTML = linhaMensagem(8, error.message);
        }
    }

    function renderizar(lista) {
        if (!lista.length) {
            tabela.innerHTML = linhaMensagem(8, "Nenhum local cadastrado.");
            return;
        }
        tabela.innerHTML = lista.map((l) => `
            <tr>
                <td>${escapeHtml(l.nome)}</td>
                <td>${escapeHtml(l.cep)}</td>
                <td>${escapeHtml(l.logradouro || "-")}</td>
                <td>${escapeHtml(l.numero || "-")}</td>
                <td>${escapeHtml(l.bairro || "-")}</td>
                <td>${escapeHtml(l.cidade)}</td>
                <td>${escapeHtml(l.uf)}</td>
                <td class="text-nowrap">
                    <button class="btn btn-sm btn-outline-primary" data-acao="editar" data-id="${l.id}">Editar</button>
                    <button class="btn btn-sm btn-outline-danger" data-acao="excluir" data-id="${l.id}">Excluir</button>
                </td>
            </tr>`).join("");
    }

    // Lê o formulário e monta o objeto enviado para a API
    function lerFormulario() {
        return {
            nome: campo("nome").value.trim(),
            cep: cepInput.value.trim(),
            logradouro: campo("logradouro").value.trim(),
            numero: campo("numero").value.trim(),
            complemento: campo("complemento").value.trim(),
            bairro: campo("bairro").value.trim(),
            cidade: campo("cidade").value.trim(),
            uf: campo("estado").value.trim().toUpperCase()
        };
    }

    function limparFormulario() {
        editandoId = null;
        form.reset();
        formTitulo.textContent = "Cadastrar local";
        btnSalvar.textContent = "Cadastrar";
        btnCancelar.classList.add("d-none");
    }

    function iniciarEdicao(id) {
        const local = locais.find((l) => l.id === id);
        if (!local) return;
        editandoId = id;
        campo("nome").value = local.nome;
        cepInput.value = local.cep;
        campo("logradouro").value = local.logradouro || "";
        campo("numero").value = local.numero || "";
        campo("complemento").value = local.complemento || "";
        campo("bairro").value = local.bairro || "";
        campo("cidade").value = local.cidade;
        campo("estado").value = local.uf;
        formTitulo.textContent = "Editar local";
        btnSalvar.textContent = "Salvar alterações";
        btnCancelar.classList.remove("d-none");
        form.scrollIntoView({ behavior: "smooth" });
    }

    async function excluir(id) {
        if (!confirm("Deseja realmente excluir este local?")) return;
        try {
            await apiJson(`/locais/${id}`, { method: "DELETE" }, "Erro ao excluir local");
            notificar("Local excluído.");
            if (editandoId === id) limparFormulario();
            await carregar();
        } catch (error) {
            console.error("Erro ao excluir local:", error);
            notificar(error.message, "danger");
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const dados = lerFormulario();

        // Validação no front
        if (!dados.nome || !dados.cep || !dados.cidade || dados.uf.length !== 2) {
            console.warn("Formulário de local incompleto:", dados);
            notificar("Preencha nome, CEP, cidade e estado (UF com 2 letras).", "warning");
            return;
        }

        await comBotaoCarregando(btnSalvar, async () => {
            try {
                if (editandoId) {
                    await apiJson(`/locais/${editandoId}`, corpoJson("PUT", dados), "Erro ao salvar local");
                    notificar("Local atualizado.");
                } else {
                    await apiJson("/locais", corpoJson("POST", dados), "Erro ao salvar local");
                    notificar("Local cadastrado.");
                }
                limparFormulario();
                await carregar();
            } catch (error) {
                console.error("Erro ao salvar local:", error);
                notificar(error.message, "danger");
            }
        });
    });

    btnCancelar.addEventListener("click", limparFormulario);

    tabela.addEventListener("click", (event) => {
        const botao = event.target.closest("button[data-acao]");
        if (!botao) return;
        if (botao.dataset.acao === "editar") iniciarEdicao(botao.dataset.id);
        if (botao.dataset.acao === "excluir") excluir(botao.dataset.id);
    });

    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const termo = searchInput.value.trim().toLowerCase();
        renderizar(locais.filter((l) =>
            [l.nome, l.logradouro, l.cidade, l.bairro, l.cep].some((v) => (v || "").toLowerCase().includes(termo))
        ));
    });

    sessao.then(carregar);
})();
