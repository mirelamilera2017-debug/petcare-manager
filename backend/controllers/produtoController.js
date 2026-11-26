const database = require("../database");

// ==========================================
// CONTROLLER DE PRODUTOS - PETCARE MANAGER
// [Mirela Santos]
// ==========================================

// VALIDAR ID
function validarId(valor) {
    const id = Number(valor);

    return Number.isSafeInteger(id) && id > 0
        ? id
        : null;
}

// VALIDAR DADOS DO PRODUTO
function validarProduto(nome, descricao, preco, estoque) {
    return (
        typeof nome === "string" &&
        nome.trim().length > 0 &&
        nome.trim().length <= 100 &&
        typeof descricao === "string" &&
        descricao.trim().length > 0 &&
        typeof preco === "number" &&
        Number.isFinite(preco) &&
        preco > 0 &&
        preco <= 99999999.99 &&
        Number(preco.toFixed(2)) === preco &&
        Number.isInteger(estoque) &&
        estoque >= 0 &&
        estoque <= 2147483647
    );
}

// FORMATAR PRODUTO
function formatarProduto(produto) {
    return {
        ...produto,
        preco: Number(produto.preco)
    };
}

// LISTAR PRODUTOS
async function listar(req, res) {
    try {
        const [produtos] = await database.execute(
            "SELECT * FROM produtos ORDER BY id"
        );

        return res.status(200).json(
            produtos.map(formatarProduto)
        );

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao listar produtos."
        });
    }
}

// BUSCAR PRODUTO PELO ID
async function buscar(req, res) {
    const id = validarId(req.params.id);

    if (!id) {
        return res.status(400).json({
            mensagem: "ID inválido."
        });
    }

    try {
        const [produtos] = await database.execute(
            "SELECT * FROM produtos WHERE id = ?",
            [id]
        );

        if (produtos.length === 0) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        return res.status(200).json(
            formatarProduto(produtos[0])
        );

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao buscar produto."
        });
    }
}

// CADASTRAR PRODUTO
async function criar(req, res) {
    const { nome, descricao, preco, estoque } = req.body || {};

    if (!validarProduto(nome, descricao, preco, estoque)) {
        return res.status(400).json({
            mensagem: "Informe nome, descrição, preço positivo e estoque inteiro não negativo."
        });
    }

    try {
        const [resultado] = await database.execute(
            `INSERT INTO produtos
            (nome, descricao, preco, estoque)
            VALUES (?, ?, ?, ?)`,
            [
                nome.trim(),
                descricao.trim(),
                preco,
                estoque
            ]
        );

        return res.status(201).json({
            mensagem: "Produto cadastrado com sucesso.",
            produto: {
                id: resultado.insertId,
                nome: nome.trim(),
                descricao: descricao.trim(),
                preco,
                estoque
            }
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao cadastrar produto."
        });
    }
}

// ATUALIZAR PRODUTO
async function atualizar(req, res) {
    const id = validarId(req.params.id);

    if (!id) {
        return res.status(400).json({
            mensagem: "ID inválido."
        });
    }

    const { nome, descricao, preco, estoque } = req.body || {};

    if (!validarProduto(nome, descricao, preco, estoque)) {
        return res.status(400).json({
            mensagem: "Informe todos os campos com valores válidos."
        });
    }

    try {
        const [resultado] = await database.execute(
            `UPDATE produtos
            SET nome = ?, descricao = ?,
                preco = ?, estoque = ?
            WHERE id = ?`,
            [
                nome.trim(),
                descricao.trim(),
                preco,
                estoque,
                id
            ]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Produto atualizado com sucesso.",
            produto: {
                id,
                nome: nome.trim(),
                descricao: descricao.trim(),
                preco,
                estoque
            }
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao atualizar produto."
        });
    }
}

// EXCLUIR PRODUTO
async function excluir(req, res) {
    const id = validarId(req.params.id);

    if (!id) {
        return res.status(400).json({
            mensagem: "ID inválido."
        });
    }

    try {
        const [produtos] = await database.execute(
            "SELECT * FROM produtos WHERE id = ?",
            [id]
        );

        if (produtos.length === 0) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        const [resultado] = await database.execute(
            "DELETE FROM produtos WHERE id = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Produto removido com sucesso.",
            produto: formatarProduto(produtos[0])
        });

    } catch (erro) {
        console.error(erro);

        if (erro.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                mensagem: "Produto possui registros vinculados."
            });
        }

        return res.status(500).json({
            mensagem: "Erro ao excluir produto."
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