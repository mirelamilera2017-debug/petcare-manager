let vacinas = [];
let pets = [];

// Carregar dados - [Mirela Santos]
async function carregarVacinas() {
    protegerPagina();

    if (!getToken()) return;

    configurarTipoAplicacao();

    try {
        pets = await apiFetch("/pets");
        vacinas = await apiFetch("/vacinas");

        carregarSelectPets();
        filtrarVacinas();

    } catch (erro) {
        console.error("Erro ao carregar vacinas:", erro);
    }
}

// Configurar tipo de aplicação - [Mirela Santos]
function configurarTipoAplicacao() {
    const tipo = document.getElementById("tipoAplicacao");

    tipo.onchange = controlarProximaDose;

    controlarProximaDose();
}

// Controlar próxima dose - [Mirela Santos]
function controlarProximaDose() {
    const tipo = document.getElementById("tipoAplicacao").value;
    const proximaDose = document.getElementById("proximaDose");

    if (tipo === "reforco") {
        proximaDose.disabled = false;
        proximaDose.required = true;

    } else {
        proximaDose.value = "";
        proximaDose.disabled = true;
        proximaDose.required = false;
    }
}

// Carregar seleção de pets - [Mirela Santos]
function carregarSelectPets() {
    const select = document.getElementById("petId");

    select.replaceChildren(
        new Option("Selecione o pet", "")
    );

    pets.forEach(pet => {
        select.add(new Option(pet.nome, pet.id));
    });
}

// Formatar datas - [Mirela Santos]
function formatarData(data) {
    if (!data) return "Não informada";

    const partes = data.slice(0, 10).split("-");

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// Formatar tipo de aplicação - [Mirela Santos]
function formatarTipoAplicacao(tipo) {
    const tipos = {
        dose_unica: "Dose única",
        reforco: "Reforço",
        sem_previsao: "Sem previsão"
    };

    return tipos[tipo] || "Não informado";
}

// Exibir histórico - [Mirela Santos]
function exibirVacinas(lista) {
    const tabela = document.getElementById("listaVacinas");

    tabela.replaceChildren();

    if (lista.length === 0) {
        const linha = tabela.insertRow();
        const celula = linha.insertCell();

        celula.colSpan = 7;
        celula.textContent = "Nenhuma vacina encontrada.";

        return;
    }

    lista.forEach(vacina => {
        const linha = tabela.insertRow();

        const campos = [
            vacina.petNome,
            vacina.nome,
            formatarData(vacina.dataAplicacao),
            formatarTipoAplicacao(vacina.tipoAplicacao),
            formatarData(vacina.proximaDose),
            vacina.observacoes || "Sem observações"
        ];

        campos.forEach(valor => {
            const celula = linha.insertCell();
            celula.textContent = valor ?? "";
        });

        const acoes = linha.insertCell();

        const editar = document.createElement("button");
        editar.className = "btn-editar";
        editar.textContent = "Editar";
        editar.onclick = () => editarVacina(vacina.id);

        const excluir = document.createElement("button");
        excluir.className = "btn-excluir";
        excluir.textContent = "Excluir";
        excluir.onclick = () => excluirVacina(vacina.id);

        acoes.append(editar, " ", excluir);
    });
}

// Cadastrar ou atualizar vacina - [Mirela Santos]
async function salvarVacina() {
    const id = document.getElementById("idVacina").value;
    const petId = document.getElementById("petId").value;
    const nome = document.getElementById("nome").value.trim();

    const dataAplicacao =
        document.getElementById("dataAplicacao").value;

    const tipoAplicacao =
        document.getElementById("tipoAplicacao").value;

    const proximaDose =
        document.getElementById("proximaDose").value;

    const observacoes =
        document.getElementById("observacoes").value.trim();

    // Validar campos obrigatórios
    if (!petId || !nome || !dataAplicacao || !tipoAplicacao) {
        alert("Preencha os campos obrigatórios.");
        return;
    }

    // Validar tipo de aplicação
    const tiposPermitidos = [
        "dose_unica",
        "reforco",
        "sem_previsao"
    ];

    if (!tiposPermitidos.includes(tipoAplicacao)) {
        alert("Tipo de aplicação inválido.");
        return;
    }

    // Validar reforço
    if (tipoAplicacao === "reforco" && !proximaDose) {
        alert("Informe a data da próxima dose para o reforço.");
        return;
    }

    // Validar dose única
    if (tipoAplicacao === "dose_unica" && proximaDose) {
        alert("Vacinas de dose única não devem possuir próxima dose.");
        return;
    }

    // Validar aplicação sem previsão
    if (tipoAplicacao === "sem_previsao" && proximaDose) {
        alert("Aplicações sem previsão não devem possuir próxima dose.");
        return;
    }

    // Validar datas
    if (proximaDose && proximaDose < dataAplicacao) {
        alert("A próxima dose não pode ser anterior à aplicação.");
        return;
    }

    const vacina = {
        petId: Number(petId),
        nome,
        dataAplicacao,
        tipoAplicacao,
        proximaDose: proximaDose || null,
        observacoes: observacoes || null
    };

    const botao = document.getElementById("btnSalvar");
    botao.disabled = true;

    try {
        if (id) {
            await apiFetch(`/vacinas/${id}`, {
                method: "PUT",
                body: JSON.stringify(vacina)
            });

            alert("Vacina atualizada com sucesso!");

        } else {
            await apiFetch("/vacinas", {
                method: "POST",
                body: JSON.stringify(vacina)
            });

            alert("Vacina cadastrada com sucesso!");
        }

        limparFormulario();
        await carregarVacinas();

    } catch (erro) {
        console.error("Erro ao salvar vacina:", erro);

    } finally {
        botao.disabled = false;
    }
}

// Editar vacina - [Mirela Santos]
function editarVacina(id) {
    const vacina = vacinas.find(v => v.id == id);

    if (!vacina) return;

    document.getElementById("idVacina").value = vacina.id;
    document.getElementById("petId").value = vacina.petId;
    document.getElementById("nome").value = vacina.nome;

    document.getElementById("dataAplicacao").value =
        vacina.dataAplicacao?.slice(0, 10) || "";

    document.getElementById("tipoAplicacao").value =
        vacina.tipoAplicacao || "";

    document.getElementById("proximaDose").value =
        vacina.proximaDose?.slice(0, 10) || "";

    document.getElementById("observacoes").value =
        vacina.observacoes || "";

    controlarProximaDose();

    document.getElementById("btnSalvar").textContent =
        "Atualizar Vacina";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Excluir vacina - [Mirela Santos]
async function excluirVacina(id) {
    if (!confirm("Deseja excluir este registro de vacinação?")) {
        return;
    }

    try {
        await apiFetch(`/vacinas/${id}`, {
            method: "DELETE"
        });

        alert("Vacina excluída com sucesso!");

        limparFormulario();
        await carregarVacinas();

    } catch (erro) {
        console.error("Erro ao excluir vacina:", erro);
    }
}

// Pesquisar vacinas - [Mirela Santos]
function filtrarVacinas() {
    const termo = document
        .getElementById("pesquisa")
        .value.toLowerCase().trim();

    const filtradas = vacinas.filter(vacina =>
        String(vacina.nome || "")
            .toLowerCase().includes(termo) ||

        String(vacina.petNome || "")
            .toLowerCase().includes(termo) ||

        formatarTipoAplicacao(vacina.tipoAplicacao)
            .toLowerCase().includes(termo)
    );

    exibirVacinas(filtradas);
}

// Limpar formulário - [Mirela Santos]
function limparFormulario() {
    const campos = [
        "idVacina",
        "petId",
        "nome",
        "dataAplicacao",
        "tipoAplicacao",
        "proximaDose",
        "observacoes"
    ];

    campos.forEach(campo => {
        document.getElementById(campo).value = "";
    });

    controlarProximaDose();

    document.getElementById("btnSalvar").textContent =
        "Salvar Vacina";
}