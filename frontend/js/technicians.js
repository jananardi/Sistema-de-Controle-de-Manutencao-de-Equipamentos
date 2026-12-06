(() => {
    const form = document.getElementById("formTechnical");
    const tabela = document.getElementById("listaTechnicians");
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");
    const btnSalvar = form.querySelector("button[type='submit']");
    const btnCancelar = document.getElementById("btnCancelar");
    const formTitulo = document.getElementById("formTitulo");
    const telefoneInput = document.getElementById("telefone");
    const campo = (id) => document.getElementById(id);

    let tecnicos = [];
    let editandoId = null;

    // Máscara de telefone: (00) 00000-0000
    telefoneInput.addEventListener("input", () => {
        const n = telefoneInput.value.replace(/\D/g, "").slice(0, 11);
        let v = n;
        if (n.length > 2) v = `(${n.slice(0, 2)}) ${n.slice(2)}`;
        if (n.length > 7) v = `(${n.slice(0, 2)}) ${n.slice(2, n.length - 4)}-${n.slice(-4)}`;
        telefoneInput.value = v;
    });

    async function carregar() {
        tabela.innerHTML = linhaMensagem(5, "Carregando...");
        try {
            tecnicos = await apiJson("/tecnicos", {}, "Erro ao carregar técnicos");
            renderizar(tecnicos);
        } catch (error) {
            console.error("Erro ao carregar técnicos:", error);
            tabela.innerHTML = linhaMensagem(5, error.message);
        }
    }

    function renderizar(lista) {
        if (!lista.length) {
            tabela.innerHTML = linhaMensagem(5, "Nenhum técnico cadastrado.");
            return;
        }
        tabela.innerHTML = lista.map((t) => `
            <tr>
                <td>${escapeHtml(t.nome)}</td>
                <td>${escapeHtml(t.telefone)}</td>
                <td>${escapeHtml(t.email)}</td>
                <td><span class="badge bg-secondary">${escapeHtml(t.especialidade)}</span></td>
                <td class="text-nowrap">
                    <button class="btn btn-sm btn-outline-primary" data-acao="editar" data-id="${t.id}">Editar</button>
                    <button class="btn btn-sm btn-outline-danger" data-acao="excluir" data-id="${t.id}">Excluir</button>
                </td>
            </tr>`).join("");
    }

    function lerFormulario() {
        return {
            nome: campo("nome").value.trim(),
            telefone: telefoneInput.value.trim(),
            email: campo("email").value.trim(),
            especialidade: campo("especialidade").value.trim()
        };
    }

    function limparFormulario() {
        editandoId = null;
        form.reset();
        formTitulo.textContent = "Cadastrar técnico";
        btnSalvar.textContent = "Cadastrar";
        btnCancelar.classList.add("d-none");
    }

    function iniciarEdicao(id) {
        const tecnico = tecnicos.find((t) => t.id === id);
        if (!tecnico) return;
        editandoId = id;
        campo("nome").value = tecnico.nome;
        telefoneInput.value = tecnico.telefone;
        campo("email").value = tecnico.email;
        campo("especialidade").value = tecnico.especialidade;
        formTitulo.textContent = "Editar técnico";
        btnSalvar.textContent = "Salvar alterações";
        btnCancelar.classList.remove("d-none");
        form.scrollIntoView({ behavior: "smooth" });
    }

    async function excluir(id) {
        if (!confirm("Deseja realmente excluir este técnico?")) return;
        try {
            await apiJson(`/tecnicos/${id}`, { method: "DELETE" }, "Erro ao excluir técnico");
            notificar("Técnico excluído.");
            if (editandoId === id) limparFormulario();
            await carregar();
        } catch (error) {
            console.error("Erro ao excluir técnico:", error);
            notificar(error.message, "danger");
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const dados = lerFormulario();

        // Todos os campos são obrigatórios
        if (!dados.nome || !dados.telefone || !dados.email || !dados.especialidade) {
            console.warn("Formulário de técnico incompleto");
            notificar("Preencha nome, telefone, e-mail e especialidade.", "warning");
            return;
        }

        await comBotaoCarregando(btnSalvar, async () => {
            try {
                if (editandoId) {
                    await apiJson(`/tecnicos/${editandoId}`, corpoJson("PUT", dados), "Erro ao salvar técnico");
                    notificar("Técnico atualizado.");
                } else {
                    await apiJson("/tecnicos", corpoJson("POST", dados), "Erro ao salvar técnico");
                    notificar("Técnico cadastrado.");
                }
                limparFormulario();
                await carregar();
            } catch (error) {
                console.error("Erro ao salvar técnico:", error);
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
        renderizar(tecnicos.filter((t) =>
            [t.nome, t.email, t.especialidade].some((v) => (v || "").toLowerCase().includes(termo))
        ));
    });

    sessao.then(carregar);
})();
