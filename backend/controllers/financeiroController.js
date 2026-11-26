const database = require("../database");

// Validar ID - [Mirela Santos]
function validarId(valor) {
    const id = Number(valor);

    return Number.isSafeInteger(id) && id > 0
        ? id : null;
}

// Validar valores monetários - [Mirela Santos]
function validarValor(valor, permitirZero = false) {
    return (
        typeof valor === "number" &&
        Number.isFinite(valor) &&
        (permitirZero ? valor >= 0 : valor > 0) &&
        valor <= 99999999.99 &&
        Math.abs(
            valor * 100 - Math.round(valor * 100)
        ) <= 0.00001
    );
}

// Validar movimentação - [Mirela Santos]
function validarDados(dados) {
    if (
        typeof dados.descricao !== "string" ||
        !dados.descricao.trim() ||
        dados.descricao.trim().length > 150
    ) {
        return "Descrição inválida.";
    }

    if (
        !["receita", "despesa", "operacao"]
            .includes(dados.tipo)
    ) {
        return "Tipo de movimentação inválido.";
    }

    if (
        typeof dados.categoria !== "string" ||
        !dados.categoria.trim() ||
        dados.categoria.trim().length > 100
    ) {
        return "Categoria inválida.";
    }

    if (!validarValor(dados.valor)) {
        return "Valor inválido.";
    }

    const custo = dados.custo === undefined
        ? 0 : dados.custo;

    if (!validarValor(custo, true)) {
        return "Custo inválido.";
    }

    if (
        dados.tipo === "operacao" &&
        dados.custo === undefined
    ) {
        return "Informe o custo da operação.";
    }

    if (
        dados.tipo !== "operacao" &&
        custo !== 0
    ) {
        return "Custos são permitidos apenas em operações.";
    }

    if (
        typeof dados.dataMovimentacao !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(
            dados.dataMovimentacao
        )
    ) {
        return "Data inválida.";
    }

    const data = new Date(
        dados.dataMovimentacao + "T00:00:00Z"
    );

    if (
        Number.isNaN(data.getTime()) ||
        data.toISOString().slice(0, 10) !==
            dados.dataMovimentacao ||
        dados.dataMovimentacao < "1000-01-01"
    ) {
        return "Data inválida.";
    }

    return null;
}

// Listar movimentações - [Mirela Santos]
async function listar(req, res) {
    try {
        const [registros] = await database.execute(`
            SELECT
                id,
                descricao,
                tipo,
                categoria,
                valor,
                custo,

                CASE
                    WHEN tipo = 'operacao'
                    THEN valor - custo
                    ELSE NULL
                END AS resultado,

                DATE_FORMAT(
                    data_movimentacao, '%Y-%m-%d'
                ) AS dataMovimentacao

            FROM financeiro
            ORDER BY data_movimentacao DESC, id DESC
        `);

        return res.json(registros);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao listar movimentações."
        });
    }
}

// Buscar por ID - [Mirela Santos]
async function buscar(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        const [registros] = await database.execute(`
            SELECT
                id,
                descricao,
                tipo,
                categoria,
                valor,
                custo,

                CASE
                    WHEN tipo = 'operacao'
                    THEN valor - custo
                    ELSE NULL
                END AS resultado,

                DATE_FORMAT(
                    data_movimentacao, '%Y-%m-%d'
                ) AS dataMovimentacao

            FROM financeiro
            WHERE id = ?
        `, [id]);

        if (registros.length === 0) {
            return res.status(404).json({
                mensagem: "Movimentação não encontrada."
            });
        }

        return res.json(registros[0]);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao buscar movimentação."
        });
    }
}

// Cadastrar movimentação - [Mirela Santos]
async function criar(req, res) {
    try {
        const dados = req.body || {};
        const erroValidacao = validarDados(dados);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        const [resultado] = await database.execute(`
            INSERT INTO financeiro
            (
                descricao,
                tipo,
                categoria,
                valor,
                custo,
                data_movimentacao
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            dados.descricao.trim(),
            dados.tipo,
            dados.categoria.trim(),
            dados.valor,
            dados.custo ?? 0,
            dados.dataMovimentacao
        ]);

        return res.status(201).json({
            mensagem: "Movimentação cadastrada com sucesso.",
            id: resultado.insertId
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao cadastrar movimentação."
        });
    }
}

// Atualizar movimentação - [Mirela Santos]
async function atualizar(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        const dados = req.body || {};
        const erroValidacao = validarDados(dados);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        const [resultado] = await database.execute(`
            UPDATE financeiro
            SET descricao = ?,
                tipo = ?,
                categoria = ?,
                valor = ?,
                custo = ?,
                data_movimentacao = ?
            WHERE id = ?
        `, [
            dados.descricao.trim(),
            dados.tipo,
            dados.categoria.trim(),
            dados.valor,
            dados.custo ?? 0,
            dados.dataMovimentacao,
            id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Movimentação não encontrada."
            });
        }

        return res.json({
            mensagem: "Movimentação atualizada com sucesso."
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao atualizar movimentação."
        });
    }
}

// Excluir movimentação - [Mirela Santos]
async function excluir(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        const [resultado] = await database.execute(
            "DELETE FROM financeiro WHERE id = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Movimentação não encontrada."
            });
        }

        return res.json({
            mensagem: "Movimentação excluída com sucesso."
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao excluir movimentação."
        });
    }
}

// Resumo financeiro - [Mirela Santos]
async function resumo(req, res) {
    try {
        const [registros] = await database.execute(`
            SELECT
                receitas,
                despesas,
                custosDiretos,

                receitas - despesas AS saldo,

                receitas - custosDiretos
                    AS resultadoBruto,

                receitas - custosDiretos - despesas
                    AS resultadoEstimado,

                CASE
                    WHEN receitas > 0
                    THEN ROUND(
                        (
                            receitas -
                            custosDiretos -
                            despesas
                        ) / receitas * 100, 2
                    )
                    ELSE 0
                END AS margem

            FROM (
                SELECT
                    COALESCE(SUM(
                        CASE
                            WHEN tipo IN (
                                'receita', 'operacao'
                            )
                            THEN valor ELSE 0
                        END
                    ), 0) AS receitas,

                    COALESCE(SUM(
                        CASE
                            WHEN tipo = 'despesa'
                            THEN valor ELSE 0
                        END
                    ), 0) AS despesas,

                    COALESCE(SUM(
                        CASE
                            WHEN tipo = 'operacao'
                            THEN custo ELSE 0
                        END
                    ), 0) AS custosDiretos

                FROM financeiro
            ) AS totais
        `);

        return res.json(registros[0]);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao calcular resumo financeiro."
        });
    }
}

module.exports = {
    listar,
    buscar,
    criar,
    atualizar,
    excluir,
    resumo
};