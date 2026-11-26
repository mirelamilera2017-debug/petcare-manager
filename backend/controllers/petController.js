const database = require("../database");

// Validar identificadores - [Mirela Santos]
function validarId(valor) {
    const id = Number(valor);

    return Number.isSafeInteger(id) && id > 0
        ? id
        : null;
}

// Validar dados do pet - [Mirela Santos]
function validarDados(dados) {
    const campos = {
        nome: 100,
        especie: 50,
        raca: 100,
        sexo: 20
    };

    for (const campo of Object.keys(campos)) {
        if (
            typeof dados[campo] !== "string" ||
            !dados[campo].trim() ||
            dados[campo].trim().length > campos[campo]
        ) {
            return `Campo ${campo} inválido.`;
        }
    }

    if (
        dados.idade !== null &&
        dados.idade !== undefined &&
        (
            !Number.isInteger(dados.idade) ||
            dados.idade < 0 ||
            dados.idade > 2147483647
        )
    ) {
        return "Idade inválida.";
    }

    if (!validarId(dados.tutorId)) {
        return "ID do tutor inválido.";
    }

    return null;
}

// Listar todos os pets com nome do tutor - [Mirela Santos]
async function listar(req, res) {
    try {
        const [pets] = await database.execute(`
            SELECT
                p.id,
                p.nome,
                p.especie,
                p.raca,
                p.idade,
                p.sexo,
                p.tutor_id AS tutorId,
                COALESCE(t.nome, 'Tutor não encontrado') AS tutorNome
            FROM pets p
            LEFT JOIN tutores t ON p.tutor_id = t.id
            ORDER BY p.id
        `);

        return res.json(pets);

    } catch (erro) {
        console.error("Erro ao listar pets:", erro);

        return res.status(500).json({
            mensagem: "Erro ao listar pets."
        });
    }
}

// Buscar pet por ID - [Mirela Santos]
async function buscar(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        const [pets] = await database.execute(`
            SELECT id, nome, especie, raca, idade,
                   sexo, tutor_id AS tutorId
            FROM pets
            WHERE id = ?
        `, [id]);

        if (pets.length === 0) {
            return res.status(404).json({
                mensagem: "Pet não encontrado."
            });
        }

        return res.json(pets[0]);

    } catch (erro) {
        console.error("Erro ao buscar pet:", erro);

        return res.status(500).json({
            mensagem: "Erro ao buscar pet."
        });
    }
}

// Cadastrar pet - [Mirela Santos]
async function criar(req, res) {
    try {
        const dados = req.body || {};
        const erroValidacao = validarDados(dados);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        const nome = dados.nome.trim();
        const especie = dados.especie.trim();
        const raca = dados.raca.trim();
        const sexo = dados.sexo.trim();
        const idade = dados.idade ?? null;
        const tutorId = validarId(dados.tutorId);

        const [tutores] = await database.execute(
            "SELECT id FROM tutores WHERE id = ?",
            [tutorId]
        );

        if (tutores.length === 0) {
            return res.status(400).json({
                mensagem: "Tutor não encontrado."
            });
        }

        const [resultado] = await database.execute(`
            INSERT INTO pets
            (nome, especie, raca, idade, sexo, tutor_id)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [nome, especie, raca, idade, sexo, tutorId]);

        return res.status(201).json({
            mensagem: "Pet cadastrado com sucesso.",
            pet: {
                id: resultado.insertId,
                nome,
                especie,
                raca,
                idade,
                sexo,
                tutorId
            }
        });

    } catch (erro) {
        console.error("Erro ao cadastrar pet:", erro);

        return res.status(500).json({
            mensagem: "Erro ao cadastrar pet."
        });
    }
}

// Atualizar pet - [Mirela Santos]
async function atualizar(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        const [pets] = await database.execute(`
            SELECT id, nome, especie, raca, idade,
                   sexo, tutor_id AS tutorId
            FROM pets
            WHERE id = ?
        `, [id]);

        if (pets.length === 0) {
            return res.status(404).json({
                mensagem: "Pet não encontrado."
            });
        }

        const atual = pets[0];
        const dados = req.body || {};

        const pet = {
            id,
            nome: dados.nome !== undefined
                ? dados.nome : atual.nome,
            especie: dados.especie !== undefined
                ? dados.especie : atual.especie,
            raca: dados.raca !== undefined
                ? dados.raca : atual.raca,
            sexo: dados.sexo !== undefined
                ? dados.sexo : atual.sexo,
            idade: dados.idade !== undefined
                ? dados.idade : atual.idade,
            tutorId: dados.tutorId !== undefined
                ? dados.tutorId : atual.tutorId
        };

        const erroValidacao = validarDados(pet);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        pet.nome = pet.nome.trim();
        pet.especie = pet.especie.trim();
        pet.raca = pet.raca.trim();
        pet.sexo = pet.sexo.trim();
        pet.tutorId = validarId(pet.tutorId);

        const [tutores] = await database.execute(
            "SELECT id FROM tutores WHERE id = ?",
            [pet.tutorId]
        );

        if (tutores.length === 0) {
            return res.status(400).json({
                mensagem: "Tutor não encontrado."
            });
        }

        await database.execute(`
            UPDATE pets
            SET nome = ?, especie = ?, raca = ?,
                idade = ?, sexo = ?, tutor_id = ?
            WHERE id = ?
        `, [
            pet.nome,
            pet.especie,
            pet.raca,
            pet.idade,
            pet.sexo,
            pet.tutorId,
            id
        ]);

        return res.json({
            mensagem: "Pet atualizado com sucesso.",
            pet
        });

    } catch (erro) {
        console.error("Erro ao atualizar pet:", erro);

        return res.status(500).json({
            mensagem: "Erro ao atualizar pet."
        });
    }
}

// Excluir pet - [Mirela Santos]
async function excluir(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        const [agendamentos] = await database.execute(
            "SELECT id FROM agendamentos WHERE pet_id = ? LIMIT 1",
            [id]
        );

        if (agendamentos.length > 0) {
            return res.status(409).json({
                mensagem: "Não é possível excluir um pet com agendamentos vinculados."
            });
        }

        const [resultado] = await database.execute(
            "DELETE FROM pets WHERE id = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Pet não encontrado."
            });
        }

        return res.json({
            mensagem: "Pet removido com sucesso."
        });

    } catch (erro) {
        console.error("Erro ao excluir pet:", erro);

        if (erro.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                mensagem: "Pet possui registros vinculados."
            });
        }

        return res.status(500).json({
            mensagem: "Erro ao excluir pet."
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