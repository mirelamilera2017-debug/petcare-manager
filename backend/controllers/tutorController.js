
const database = require("../database");

// Listar todos os tutores - [Mirela Santos]
async function listar(req, res) {
    try {
        const [tutores] = await database.execute(
            "SELECT * FROM tutores ORDER BY id"
        );

        return res.json(tutores);

    } catch (erro) {
        console.error("Erro ao listar tutores:", erro);

        return res.status(500).json({
            mensagem: "Erro ao listar tutores."
        });
    }
}

// Buscar tutor por ID - [Mirela Santos]
async function buscar(req, res) {
    try {
        const { id } = req.params;

        const [tutores] = await database.execute(
            "SELECT * FROM tutores WHERE id = ?",
            [id]
        );

        if (tutores.length === 0) {
            return res.status(404).json({
                mensagem: "Tutor não encontrado."
            });
        }

        return res.json(tutores[0]);

    } catch (erro) {
        console.error("Erro ao buscar tutor:", erro);

        return res.status(500).json({
            mensagem: "Erro ao buscar tutor."
        });
    }
}

// Cadastrar tutor - [Mirela Santos]
async function criar(req, res) {
    try {
        const { nome, telefone, endereco } = req.body;

        if (!nome || !telefone || !endereco) {
            return res.status(400).json({
                mensagem: "Preencha todos os campos."
            });
        }

        const [resultado] = await database.execute(
            `INSERT INTO tutores (nome, telefone, endereco)
             VALUES (?, ?, ?)`,
            [nome, telefone, endereco]
        );

        const tutor = {
            id: resultado.insertId,
            nome,
            telefone,
            endereco
        };

        return res.status(201).json({
            mensagem: "Tutor cadastrado com sucesso.",
            tutor
        });

    } catch (erro) {
        console.error("Erro ao cadastrar tutor:", erro);

        return res.status(500).json({
            mensagem: "Erro ao cadastrar tutor."
        });
    }
}

// Atualizar tutor - [Mirela Santos]
async function atualizar(req, res) {
    try {
        const { id } = req.params;
        const { nome, telefone, endereco } = req.body;

        if (!nome || !telefone || !endereco) {
            return res.status(400).json({
                mensagem: "Preencha todos os campos."
            });
        }

        const [resultado] = await database.execute(
            `UPDATE tutores
             SET nome = ?, telefone = ?, endereco = ?
             WHERE id = ?`,
            [nome, telefone, endereco, id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Tutor não encontrado."
            });
        }

        return res.json({
            mensagem: "Tutor atualizado com sucesso.",
            tutor: {
                id: Number(id),
                nome,
                telefone,
                endereco
            }
        });

    } catch (erro) {
        console.error("Erro ao atualizar tutor:", erro);

        return res.status(500).json({
            mensagem: "Erro ao atualizar tutor."
        });
    }
}

// Excluir tutor - [Mirela Santos]
async function excluir(req, res) {
    try {
        const { id } = req.params;

        const [resultado] = await database.execute(
            "DELETE FROM tutores WHERE id = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Tutor não encontrado."
            });
        }

        return res.json({
            mensagem: "Tutor removido com sucesso."
        });

    } catch (erro) {
        console.error("Erro ao excluir tutor:", erro);

        if (erro.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                mensagem: "Não é possível excluir um tutor que possui registros vinculados."
            });
        }

        return res.status(500).json({
            mensagem: "Erro ao excluir tutor."
        });
    }
}

module.exports = {
    listar,
    buscar,
    criar,
    atualizar,
    excluir
};
