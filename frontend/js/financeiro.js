let movimentacoes = [];

// FORMATAR VALORES FINANCEIROS - [Mirela Santos]

function formatarMoedaFinanceira(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// DEFINIR COR DO RESULTADO - [Mirela Santos]

function corResultado(valor) {
    const numero = Number(valor);

    if (numero < 0) return "#dc2626";
    if (numero > 0) return "#16a34a";

    return "#64748b";
}

// ATUALIZAR INDICADORES - [Mirela Santos]

function atualizarIndicador(id, valor, percentual = false) {
    const elemento = document.getElementById(id);

    elemento.textContent = percentual
        ? Number(valor || 0).toLocaleString("pt-BR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + "%"
        : formatarMoedaFinanceira(valor);

    elemento.style.color = corResultado(valor);
}

// CARREGAR DADOS FINANCEIROS - [Mirela Santos]

async function carregarFinanceiro() {
    protegerPagina();

    if (!getToken()) return;

    try {
        movimentacoes = await apiFetch("/financeiro");

        const resumo = await apiFetch("/financeiro/resumo");

        document.getElementById("totalReceitas").textContent =
            formatarMoedaFinanceira(resumo.receitas);

        document.getElementById("totalDespesas").textContent =
            formatarMoedaFinanceira(resumo.despesas);

        document.getElementById("totalCustos").textContent =
            formatarMoedaFinanceira(resumo.custosDiretos);

        atualizarIndicador(
            "saldoAtual",
            resumo.saldo
        );

        atualizarIndicador(
            "resultadoBruto",
            resumo.resultadoBruto
        );

        atualizarIndicador(
            "resultadoEstimado",
            resumo.resultadoEstimado
        );

        atualizarIndicador(
            "margemFinanceira",
            resumo.margem,
            true
        );

        atualizarCamposFinanceiros();
        filtrarMovimentacoes();

    } catch (erro) {
        console.error("Erro ao carregar financeiro:", erro);
    }
}

// ATUALIZAR CAMPOS CONFORME O TIPO - [Mirela Santos]

function atualizarCamposFinanceiros() {
    const tipo = document.getElementById("tipo").value;

    const campoCusto =
        document.getElementById("campoCusto");

    const campoResultado =
        document.getElementById("campoResultado");

    const labelValor =
        document.getElementById("labelValor");

    const orientacao =
        document.getElementById("orientacaoFinanceira");

    const custo =
        document.getElementById("custo");

    campoCusto.style.display = "none";
    campoResultado.style.display = "none";

    orientacao.style.display = "none";
    orientacao.textContent = "";

    custo.disabled = true;

    if (tipo === "operacao") {

        campoCusto.style.display = "block";
        campoResultado.style.display = "block";

        custo.disabled = false;

        labelValor.textContent = "Valor recebido (R$)";

        orientacao.textContent =
            "Informe o valor recebido e os custos diretamente relacionados à operação, como shampoo, materiais ou custo do produto vendido.";

    } else if (tipo === "receita") {

        labelValor.textContent = "Valor recebido (R$)";

        custo.value = "0";

        orientacao.textContent =
            "Registre uma entrada financeira independente, sem custo direto associado.";

    } else if (tipo === "despesa") {

        labelValor.textContent = "Valor pago (R$)";

        custo.value = "0";

        orientacao.textContent =
            "Registre despesas gerais, como aluguel, funcionários, energia, água ou manutenção.";

    } else {

        labelValor.textContent = "Valor (R$)";

        custo.value = "0";
    }

    if (tipo) {
        orientacao.style.display = "block";
        orientacao.style.padding = "15px";
        orientacao.style.marginTop = "15px";
        orientacao.style.backgroundColor = "#eff6ff";
        orientacao.style.color = "#1e40af";
        orientacao.style.borderRadius = "8px";
    }

    calcularResultadoOperacao();
}

// CALCULAR RESULTADO EM TEMPO REAL - [Mirela Santos]

function calcularResultadoOperacao() {
    const tipo = document.getElementById("tipo").value;

    const campoResultado =
        document.getElementById("resultadoOperacao");

    if (tipo !== "operacao") {
        campoResultado.value = "R$ 0,00";
        campoResultado.style.color = "#64748b";
        return;
    }

    const valor =
        Number(document.getElementById("valor").value);

    const custo =
        Number(document.getElementById("custo").value);

    if (
        !Number.isFinite(valor) ||
        !Number.isFinite(custo) ||
        valor < 0 ||
        custo < 0
    ) {
        campoResultado.value = "Valor inválido";
        campoResultado.style.color = "#dc2626";
        return;
    }

    const resultado =
        (Math.round(valor * 100) -
         Math.round(custo * 100)) / 100;

    campoResultado.value =
        formatarMoedaFinanceira(resultado);

    campoResultado.style.color =
        corResultado(resultado);

    campoResultado.style.fontWeight = "bold";
}

// FORMATAR DATA SEM ALTERAÇÃO DE FUSO HORÁRIO

function formatarData(data) {
    if (!data) return "Não informada";

    const [ano, mes, dia] = String(data)
        .substring(0, 10)
        .split("-");

    return `${dia}/${mes}/${ano}`;
}

// EXIBIR MOVIMENTAÇÕES - [Mirela Santos]

function exibirMovimentacoes(lista) {
    const tabela = document.getElementById("listaFinanceiro");

    tabela.innerHTML = "";

    if (lista.length === 0) {
        tabela.innerHTML = `
            <tr>
                <td colspan="8">
                    Nenhuma movimentação encontrada.
                </td>
            </tr>
        `;

        return;
    }

    lista.forEach(item => {

        const operacao = item.tipo === "operacao";
        const despesa = item.tipo === "despesa";

        const nomesTipos = {
            operacao: "Operação",
            receita: "Receita",
            despesa: "Despesa"
        };

        const coresTipos = {
            operacao: "#2563eb",
            receita: "#16a34a",
            despesa: "#dc2626"
        };

        const linha = document.createElement("tr");

        const valores = [
            item.descricao,

            nomesTipos[item.tipo] || item.tipo,

            item.categoria,

            `${despesa ? "-" : "+"} ${
                formatarMoedaFinanceira(item.valor)
            }`,

            operacao
                ? formatarMoedaFinanceira(item.custo)
                : "—",

            operacao
                ? formatarMoedaFinanceira(item.resultado)
                : "—",

            formatarData(item.dataMovimentacao)
        ];

        valores.forEach((valor, indice) => {

            const coluna = document.createElement("td");

            coluna.textContent = valor;

            if (indice === 1) {
                coluna.style.color = coresTipos[item.tipo];
                coluna.style.fontWeight = "bold";
            }

            if (indice === 3) {
                coluna.style.color =
                    despesa ? "#dc2626" : "#16a34a";

                coluna.style.fontWeight = "bold";
            }

            if (indice === 4 && operacao) {
                coluna.style.color = "#ea580c";
                coluna.style.fontWeight = "bold";
            }

            if (indice === 5 && operacao) {
                coluna.style.color =
                    corResultado(item.resultado);

                coluna.style.fontWeight = "bold";
            }

            linha.appendChild(coluna);
        });

        const acoes = document.createElement("td");

        const editar = document.createElement("button");

        editar.className = "btn-editar";
        editar.textContent = "Editar";

        editar.onclick = () =>
            editarMovimentacao(item.id);

        const excluir = document.createElement("button");

        excluir.className = "btn-excluir";
        excluir.textContent = "Excluir";

        excluir.onclick = () =>
            excluirMovimentacao(item.id);

        acoes.appendChild(editar);
        acoes.appendChild(excluir);

        linha.appendChild(acoes);
        tabela.appendChild(linha);
    });
}

// VALIDAR VALORES MONETÁRIOS - [Mirela Santos]

function validarValorFinanceiro(valor, permitirZero = false) {
    return (
        Number.isFinite(valor) &&
        (permitirZero ? valor >= 0 : valor > 0) &&
        valor <= 99999999.99 &&
        Math.abs(
            valor * 100 - Math.round(valor * 100)
        ) < 0.00001
    );
}

// CADASTRAR OU ATUALIZAR MOVIMENTAÇÃO

async function salvarMovimentacao() {

    const id =
        document.getElementById("idMovimentacao").value;

    const descricao =
        document.getElementById("descricao").value.trim();

    const tipo =
        document.getElementById("tipo").value;

    const categoria =
        document.getElementById("categoria").value;

    const valor =
        Number(document.getElementById("valor").value);

    const custo = tipo === "operacao"
        ? Number(document.getElementById("custo").value)
        : 0;

    const dataMovimentacao =
        document.getElementById("dataMovimentacao").value;

    if (!descricao || !tipo || !categoria || !dataMovimentacao) {
        alert("Preencha todos os campos obrigatórios.");
        return;
    }

    if (descricao.length > 150) {
        alert("A descrição deve possuir até 150 caracteres.");
        return;
    }

    if (!["operacao", "receita", "despesa"].includes(tipo)) {
        alert("Tipo de movimentação inválido.");
        return;
    }

    if (!validarValorFinanceiro(valor)) {
        alert("Informe um valor válido, maior que zero e com até duas casas decimais.");
        return;
    }

    if (!validarValorFinanceiro(custo, true)) {
        alert("Informe um custo válido, maior ou igual a zero e com até duas casas decimais.");
        return;
    }

    // PERMITIR OPERAÇÕES COM PREJUÍZO

    if (tipo === "operacao" && custo > valor) {

        const confirmar = confirm(
            "O custo é maior que o valor recebido. " +
            "Esta operação apresentará prejuízo de " +
            formatarMoedaFinanceira(custo - valor) +
            ". Deseja continuar?"
        );

        if (!confirmar) return;
    }

    const movimentacao = {
        descricao,
        tipo,
        categoria,
        valor,
        custo,
        dataMovimentacao
    };

    try {

        if (id) {

            await apiFetch(`/financeiro/${id}`, {
                method: "PUT",
                body: JSON.stringify(movimentacao)
            });

            alert("Movimentação atualizada com sucesso!");

        } else {

            await apiFetch("/financeiro", {
                method: "POST",
                body: JSON.stringify(movimentacao)
            });

            alert("Movimentação cadastrada com sucesso!");
        }

        limparFormulario();

        await carregarFinanceiro();

    } catch (erro) {
        console.error("Erro ao salvar movimentação:", erro);
    }
}

// EDITAR MOVIMENTAÇÃO - [Mirela Santos]

function editarMovimentacao(id) {

    const item = movimentacoes.find(
        m => Number(m.id) === Number(id)
    );

    if (!item) return;

    document.getElementById("idMovimentacao").value =
        item.id;

    document.getElementById("descricao").value =
        item.descricao;

    document.getElementById("tipo").value =
        item.tipo;

    const categoria =
        document.getElementById("categoria");

    // PRESERVAR CATEGORIAS JÁ CADASTRADAS

    const categoriaExiste = Array.from(categoria.options)
        .some(opcao => opcao.value === item.categoria);

    if (!categoriaExiste) {
        categoria.add(
            new Option(item.categoria, item.categoria)
        );
    }

    categoria.value = item.categoria;

    document.getElementById("valor").value =
        item.valor;

    document.getElementById("custo").value =
        item.custo || 0;

    document.getElementById("dataMovimentacao").value =
        String(item.dataMovimentacao).substring(0, 10);

    atualizarCamposFinanceiros();

    document.getElementById("descricao").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// EXCLUIR MOVIMENTAÇÃO

async function excluirMovimentacao(id) {

    if (!confirm("Deseja excluir esta movimentação?")) {
        return;
    }

    try {

        await apiFetch(`/financeiro/${id}`, {
            method: "DELETE"
        });

        alert("Movimentação excluída com sucesso!");

        const idEdicao =
            document.getElementById("idMovimentacao").value;

        if (Number(idEdicao) === Number(id)) {
            limparFormulario();
        }

        await carregarFinanceiro();

    } catch (erro) {
        console.error("Erro ao excluir movimentação:", erro);
    }
}

// PESQUISAR E FILTRAR MOVIMENTAÇÕES

function filtrarMovimentacoes() {

    const termo = document
        .getElementById("pesquisa")
        .value.toLowerCase().trim();

    const tipo =
        document.getElementById("filtroTipo").value;

    const filtradas = movimentacoes.filter(item => {

        const correspondePesquisa =
            item.descricao.toLowerCase().includes(termo) ||
            item.categoria.toLowerCase().includes(termo);

        const correspondeTipo =
            !tipo || item.tipo === tipo;

        return correspondePesquisa && correspondeTipo;
    });

    exibirMovimentacoes(filtradas);
}

// LIMPAR FORMULÁRIO - [Mirela Santos]

function limparFormulario() {

    document.getElementById("idMovimentacao").value = "";
    document.getElementById("descricao").value = "";
    document.getElementById("tipo").value = "";
    document.getElementById("categoria").value = "";
    document.getElementById("valor").value = "";
    document.getElementById("custo").value = "0";
    document.getElementById("dataMovimentacao").value = "";

    document.getElementById("resultadoOperacao").value =
        "R$ 0,00";

    atualizarCamposFinanceiros();
}