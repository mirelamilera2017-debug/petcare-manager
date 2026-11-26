const database = require("../database");

// ==========================================
// CONTROLLER DE SERVIÇOS - PETCARE MANAGER
// [Mirela Santos]
// ==========================================

// VALIDAR ID
function validarId(valor) {
    const id = Number(valor);

    return Number.isSafeInteger(id) && id > 0
        ? id
        : null;
}

// VALIDAR DADOS DO SERVIÇO
function validarDados(nome, descricao, preco) {
    return (
        typeof nome === "string" &&
        nome.trim().length > 0 &&
        nome.trim().length <= 100 &&
        typeof descricao === "string" &&
        descricao.trim().length > 0 &&
        typeof preco === "number" &&
        Number.isFinite(preco) &&
        preco > 0 &&
        preco <= 99999999.99
    );
}

// FORMATAR SERVIÇO
function formatarServico(servico) {
    return {
        ...servico,
        preco: Number(servico.preco)
    };
}

// LISTAR SERVIÇOS
async function listar(req, res) {
    try {
        const [servicos] = await database.execute(
            "SELECT * FROM servicos ORDER BY id"
        );

        return res.status(200).json(
            servicos.map(formatarServico)
        );

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao listar serviços."
        });
    }
}

// BUSCAR SERVIÇO POR ID
async function buscar(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        const [servicos] = await database.execute(
            "SELECT * FROM servicos WHERE id = ?",
            [id]
        );

        if (servicos.length === 0) {
            return res.status(404).json({
                mensagem: "Serviço não encontrado."
            });
        }

        return res.status(200).json(
            formatarServico(servicos[0])
        );

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao buscar serviço."
        });
    }
}

// CADASTRAR SERVIÇO
async function criar(req, res) {
    try {
        const { nome, descricao, preco } = req.body || {};

        if (!validarDados(nome, descricao, preco)) {
            return res.status(400).json({
                mensagem: "Informe nome, descrição e preço positivo válido."
            });
        }

        const [resultado] = await database.execute(
            `INSERT INTO servicos
            (nome, descricao, preco)
            VALUES (?, ?, ?)`,
            [nome.trim(), descricao.trim(), preco]
        );

        const [servicos] = await database.execute(
            "SELECT * FROM servicos WHERE id = ?",
            [resultado.insertId]
        );

        return res.status(201).json({
            mensagem: "Serviço cadastrado com sucesso.",
            servico: formatarServico(servicos[0])
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao cadastrar serviço."
        });
    }
}

// ATUALIZAR SERVIÇO
async function atualizar(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        const { nome, descricao, preco } = req.body || {};

        if (!validarDados(nome, descricao, preco)) {
            return res.status(400).json({
                mensagem: "Informe todos os campos com valores válidos."
            });
        }

        const [existente] = await database.execute(
            "SELECT id FROM servicos WHERE id = ?",
            [id]
        );

        if (existente.length === 0) {
            return res.status(404).json({
                mensagem: "Serviço não encontrado."
            });
        }

        await database.execute(
            `UPDATE servicos
            SET nome = ?, descricao = ?, preco = ?
            WHERE id = ?`,
            [nome.trim(), descricao.trim(), preco, id]
        );

        const [servicos] = await database.execute(
            "SELECT * FROM servicos WHERE id = ?",
            [id]
        );

        return res.status(200).json({
            mensagem: "Serviço atualizado com sucesso.",
            servico: formatarServico(servicos[0])
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao atualizar serviço."
        });
    }
}

// EXCLUIR SERVIÇO
async function excluir(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        const [servicos] = await database.execute(
            "SELECT * FROM servicos WHERE id = ?",
            [id]
        );

        if (servicos.length === 0) {
            return res.status(404).json({
                mensagem: "Serviço não encontrado."
            });
        }

        // Verificar agendamentos vinculados
        const [agendamentos] = await database.execute(
            "SELECT id FROM agendamentos WHERE servico_id = ? LIMIT 1",
            [id]
        );

        if (agendamentos.length > 0) {
            return res.status(409).json({
                mensagem: "Não é possível excluir um serviço com agendamentos vinculados."
            });
        }

        await database.execute(
            "DELETE FROM servicos WHERE id = ?",
            [id]
        );

        return res.status(200).json({
            mensagem: "Serviço removido com sucesso.",
            servico: formatarServico(servicos[0])
        });

    } catch (erro) {
        console.error(erro);

        if (erro.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                mensagem: "Serviço possui registros vinculados."
            });
        }

        return res.status(500).json({
            mensagem: "Erro ao excluir serviço."
        });
    }
}

// EXPORTAR FUNÇÕES
module.exports = {
    listar,
    buscar,
    criar,
    atualizar,
    excluir
};