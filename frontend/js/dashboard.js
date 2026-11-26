// ==========================================
// PETCARE MANAGER - DASHBOARD
// ==========================================

let graficoFinanceiro = null;

// FORMATAR VALORES MONETÁRIOS

function formatarMoedaDashboard(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// ATUALIZAR INDICADORES

function atualizarDashboard(id, valor) {
    const elemento = document.getElementById(id);

    if (elemento) {
        elemento.textContent = valor;
    }
}

// ATUALIZAR RESULTADOS FINANCEIROS

function atualizarResultado(id, valor, percentual = false) {
    const elemento = document.getElementById(id);

    if (!elemento) return;

    const numero = Number(valor || 0);

    elemento.textContent = percentual
        ? numero.toLocaleString("pt-BR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + "%"
        : formatarMoedaDashboard(numero);

    elemento.style.color =
        numero > 0 ? "#16a34a" :
        numero < 0 ? "#dc2626" :
        "#64748b";
}

// CARREGAR PERFIL DO USUÁRIO

function carregarPerfilDashboard() {
    const usuarioSalvo = localStorage.getItem("usuario");

    if (!usuarioSalvo) return;

    try {
        const usuario = JSON.parse(usuarioSalvo);

        const nomes = String(usuario.nome || "Administrador")
            .trim()
            .split(/\s+/);

        const nomeFormatado = nomes
            .map(nome =>
                nome.charAt(0).toUpperCase() + nome.slice(1)
            )
            .join(" ");

        const iniciais = nomes
            .slice(0, 2)
            .map(nome => nome.charAt(0).toUpperCase())
            .join("");

        atualizarDashboard(
            "usuario",
            `Bem-vindo(a), ${nomeFormatado}!`
        );

        atualizarDashboard("nomePerfil", nomeFormatado);
        atualizarDashboard("avatarUsuario", iniciais);

    } catch (erro) {
        console.error("Erro ao carregar perfil:", erro);
    }
}

// ATUALIZAR STATUS DO SISTEMA

function atualizarStatusSistema(texto, tipo) {
    const elemento = document.getElementById("statusSistema");

    if (!elemento) return;

    elemento.textContent = texto;

    const cores = {
        online: ["#dcfce7", "#166534"],
        parcial: ["#fef3c7", "#92400e"],
        offline: ["#fee2e2", "#991b1b"],
        carregando: ["#dbeafe", "#1e40af"]
    };

    const cor = cores[tipo];

    elemento.style.backgroundColor = cor[0];
    elemento.style.color = cor[1];
}

// OBTER DATA LOCAL

function obterDataAtual() {
    const agora = new Date();

    const ano = agora.getFullYear();

    const mes = String(
        agora.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        agora.getDate()
    ).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

// INDICADORES DE VACINAÇÃO

function atualizarVacinacao(vacinas) {
    const hoje = obterDataAtual();

    let proximas = 0;
    let dosesHoje = 0;
    let atrasadas = 0;
    let semProximaDose = 0;

    vacinas.forEach(vacina => {

        if (!vacina.proximaDose) {
            semProximaDose++;
            return;
        }

        const data = String(
            vacina.proximaDose
        ).substring(0, 10);

        if (data > hoje) {
            proximas++;
        } else if (data === hoje) {
            dosesHoje++;
        } else {
            atrasadas++;
        }

    });

    atualizarDashboard("qtVacinas", vacinas.length);

    atualizarDashboard(
        "qtProximasDoses",
        proximas
    );

    atualizarDashboard(
        "qtDosesHoje",
        dosesHoje
    );

    atualizarDashboard(
        "qtDosesAtrasadas",
        atrasadas
    );

    atualizarDashboard(
        "qtSemProximaDose",
        semProximaDose
    );
}

// INDICADORES FINANCEIROS

function atualizarFinanceiroDashboard(resumo) {

    atualizarDashboard(
        "totalReceitas",
        formatarMoedaDashboard(resumo.receitas)
    );

    atualizarDashboard(
        "totalDespesas",
        formatarMoedaDashboard(resumo.despesas)
    );

    atualizarDashboard(
        "totalCustos",
        formatarMoedaDashboard(resumo.custosDiretos)
    );

    atualizarResultado(
        "saldoAtual",
        resumo.saldo
    );

    atualizarResultado(
        "resultadoBruto",
        resumo.resultadoBruto
    );

    atualizarResultado(
        "resultadoEstimado",
        resumo.resultadoEstimado
    );

    atualizarResultado(
        "margemFinanceira",
        resumo.margem,
        true
    );

    criarGraficoFinanceiro(resumo);
}

// GRÁFICO FINANCEIRO

function criarGraficoFinanceiro(resumo) {

    const canvas = document.getElementById(
        "graficoFinanceiro"
    );

    if (!canvas || typeof Chart === "undefined") {
        console.warn("Chart.js não está disponível.");
        return;
    }

    if (graficoFinanceiro) {
        graficoFinanceiro.destroy();
    }

    graficoFinanceiro = new Chart(canvas, {

        type: "bar",

        data: {
            labels: [
                "Receitas",
                "Despesas gerais",
                "Custos diretos"
            ],

            datasets: [{
                label: "Valor financeiro",

                data: [
                    Number(resumo.receitas || 0),
                    Number(resumo.despesas || 0),
                    Number(resumo.custosDiretos || 0)
                ],

                backgroundColor: [
                    "#16a34a",
                    "#ef4444",
                    "#f59e0b"
                ],

                borderRadius: 8,
                borderSkipped: false,
                maxBarThickness: 45
            }]
        },

        options: {

            indexAxis: "y",

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: contexto =>
                            formatarMoedaDashboard(
                                contexto.parsed.x
                            )
                    }
                }

            },

            scales: {

                x: {
                    beginAtZero: true,

                    grid: {
                        color: "#e2e8f0"
                    },

                    ticks: {
                        color: "#64748b",

                        callback: valor =>
                            formatarMoedaDashboard(valor)
                    }
                },

                y: {
                    grid: {
                        display: false
                    },

                    ticks: {
                        color: "#475569",

                        font: {
                            family: "Inter",
                            size: 12,
                            weight: "500"
                        }
                    }
                }

            }

        }

    });
}

// CARREGAR DASHBOARD

async function carregarDashboard() {

    protegerPagina();

    if (!getToken()) return;

    carregarPerfilDashboard();

    atualizarStatusSistema(
        "Carregando...",
        "carregando"
    );

    const consultas = [

        {
            rota: "/tutores",
            atualizar: dados =>
                atualizarDashboard("qtTutores", dados.length)
        },

        {
            rota: "/pets",
            atualizar: dados =>
                atualizarDashboard("qtPets", dados.length)
        },

        {
            rota: "/produtos",
            atualizar: dados =>
                atualizarDashboard("qtProdutos", dados.length)
        },

        {
            rota: "/servicos",
            atualizar: dados =>
                atualizarDashboard("qtServicos", dados.length)
        },

        {
            rota: "/agendamentos",
            atualizar: dados =>
                atualizarDashboard("qtAgendamentos", dados.length)
        },

        {
            rota: "/vacinas",
            atualizar: atualizarVacinacao
        },

        {
            rota: "/financeiro/resumo",
            atualizar: atualizarFinanceiroDashboard
        }

    ];

    const resultados = await Promise.allSettled(

        consultas.map(async consulta => {

            const dados = await apiFetch(consulta.rota);

            consulta.atualizar(dados);

        })

    );

    let falhas = 0;

    resultados.forEach((resultado, indice) => {

        if (resultado.status === "rejected") {

            falhas++;

            console.error(
                "Erro na rota:",
                consultas[indice].rota,
                resultado.reason
            );

        }

    });

    if (falhas === 0) {

        atualizarStatusSistema(
            "Sistema Online",
            "online"
        );

    } else if (falhas === consultas.length) {

        atualizarStatusSistema(
            "Sistema indisponível",
            "offline"
        );

    } else {

        atualizarStatusSistema(
            "Carregamento parcial",
            "parcial"
        );

    }

}
// ==========================================
// MODAL DE CONTROLE DE VACINAÇÃO
// ==========================================

// Formatar datas no padrão brasileiro
function formatarDataVacina(data) {
    if (!data) return "Não informada";

    const partes = String(data).slice(0, 10).split("-");

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// Calcular quantidade de dias
function calcularPrazoVacina(data) {
    if (!data) return null;

    const hoje = obterDataAtual();
    const prevista = String(data).slice(0, 10);

    return Math.round(
        (Date.parse(prevista) - Date.parse(hoje))
        / 86400000
    );
}

// Abrir janela de vacinação
async function abrirModalVacinas(tipo) {

    const modal = document.getElementById("modalVacinas");
    const tabela = document.getElementById("listaModalVacinas");

    const configuracoes = {
        proximas: {
            titulo: "Próximas doses",
            descricao: "Vacinas previstas para datas futuras."
        },
        hoje: {
            titulo: "Doses para hoje",
            descricao: "Vacinas previstas para a data atual."
        },
        atrasadas: {
            titulo: "Previsões vencidas",
            descricao: "Registros com datas previstas ultrapassadas."
        },
        semDose: {
            titulo: "Sem próxima dose",
            descricao: "Registros sem previsão de nova aplicação."
        }
    };

    const config = configuracoes[tipo];

    if (!config || !modal || !tabela) return;

    atualizarDashboard(
        "tituloModalVacinas",
        config.titulo
    );

    atualizarDashboard(
        "descricaoModalVacinas",
        config.descricao
    );

    atualizarDashboard("totalModalVacinas", "—");

    tabela.replaceChildren();

    const linhaCarregando = tabela.insertRow();
    const celulaCarregando = linhaCarregando.insertCell();

    celulaCarregando.colSpan = 5;
    celulaCarregando.className = "modal-vazio";
    celulaCarregando.textContent = "Carregando registros...";

    if (!modal.open) {
        modal.showModal();
    }

    try {

        const vacinas = await apiFetch("/vacinas");
        const hoje = obterDataAtual();

        // Filtrar registros conforme o indicador
        const filtradas = vacinas.filter(vacina => {

            const data = vacina.proximaDose
                ? String(vacina.proximaDose).slice(0, 10)
                : null;

            switch (tipo) {

                case "proximas":
                    return data && data > hoje;

                case "hoje":
                    return data === hoje;

                case "atrasadas":
                    return data && data < hoje;

                case "semDose":
                    return !data;

                default:
                    return false;
            }

        });

        // Ordenar pelas datas
        filtradas.sort((a, b) =>
            String(a.proximaDose || "")
                .localeCompare(String(b.proximaDose || ""))
        );

        atualizarDashboard(
            "totalModalVacinas",
            filtradas.length
        );

        tabela.replaceChildren();

        // Nenhum registro encontrado
        if (filtradas.length === 0) {

            const linha = tabela.insertRow();
            const celula = linha.insertCell();

            celula.colSpan = 5;
            celula.className = "modal-vazio";

            celula.textContent =
                "Nenhum registro encontrado nesta categoria.";

            return;
        }

        // Exibir animais e informações
        filtradas.forEach(vacina => {

            const linha = tabela.insertRow();

            const campos = [
                vacina.petNome || "Não informado",
                vacina.nome || "Não informada",
                formatarDataVacina(vacina.dataAplicacao),
                formatarDataVacina(vacina.proximaDose)
            ];

            campos.forEach(valor => {

                const celula = linha.insertCell();
                celula.textContent = valor;

            });

            // Indicador de prazo
            const celulaPrazo = linha.insertCell();
            const prazo = document.createElement("span");

            prazo.className = "prazo-vacina";

            const dias = calcularPrazoVacina(
                vacina.proximaDose
            );

            if (dias === null) {

                prazo.classList.add("prazo-sem-dose");
                prazo.textContent = "Sem previsão";

            } else if (dias === 0) {

                prazo.classList.add("prazo-hoje");
                prazo.textContent = "Hoje";

            } else if (dias > 0) {

                prazo.classList.add("prazo-proximo");

                prazo.textContent =
                    dias === 1 ? "1 dia" : `${dias} dias`;

            } else {

                prazo.classList.add("prazo-atrasado");

                const vencidos = Math.abs(dias);

                prazo.textContent = vencidos === 1
                    ? "Vencida há 1 dia"
                    : `Vencida há ${vencidos} dias`;

            }

            celulaPrazo.appendChild(prazo);

        });

    } catch (erro) {

        console.error("Erro ao consultar vacinas:", erro);

        tabela.replaceChildren();

        const linha = tabela.insertRow();
        const celula = linha.insertCell();

        celula.colSpan = 5;
        celula.className = "modal-vazio";

        celula.textContent =
            "Não foi possível carregar os registros.";

    }
}

// Fechar janela
function fecharModalVacinas() {

    const modal = document.getElementById("modalVacinas");

    if (modal && modal.open) {
        modal.close();
    }

}