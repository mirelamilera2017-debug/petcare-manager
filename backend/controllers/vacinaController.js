const database = require("../database");

// Validar identificadores - [Mirela Santos]
function validarId(valor) {
    const id = Number(valor);

    return Number.isSafeInteger(id) && id > 0
        && id <= 2147483647 ? id : null;
}

// Validar datas - [Mirela Santos]
function validarData(valor) {
    if (
        typeof valor !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(valor) ||
        valor < "1000-01-01"
    ) {
        return false;
    }

    const data = new Date(valor + "T00:00:00Z");

    return !isNaN(data.getTime()) &&
        data.toISOString().slice(0, 10) === valor;
}

// Validar dados da vacina - [Mirela Santos]
function validarDados(dados) {
    if (!validarId(dados.petId)) {
        return "ID do pet inválido.";
    }

    if (
        typeof dados.nome !== "string" ||
        !dados.nome.trim() ||
        dados.nome.trim().length > 100
    ) {
        return "Nome da vacina inválido.";
    }

    if (!validarData(dados.dataAplicacao)) {
        return "Data de aplicação inválida.";
    }

    const tiposPermitidos = [
        "dose_unica",
        "reforco",
        "sem_previsao"
    ];

    if (!tiposPermitidos.includes(dados.tipoAplicacao)) {
        return "Tipo de aplicação inválido.";
    }

    const possuiProximaDose =
        dados.proximaDose !== null &&
        dados.proximaDose !== undefined &&
        dados.proximaDose !== "";

    // Regras para dose única
    if (
        dados.tipoAplicacao === "dose_unica" &&
        possuiProximaDose
    ) {
        return "Vacinas de dose única não devem possuir próxima dose.";
    }

    // Regras para reforço
    if (
        dados.tipoAplicacao === "reforco" &&
        !possuiProximaDose
    ) {
        return "Informe a data da próxima dose para o reforço.";
    }

    // Regras para aplicação sem previsão
    if (
        dados.tipoAplicacao === "sem_previsao" &&
        possuiProximaDose
    ) {
        return "Aplicações sem previsão não devem possuir próxima dose.";
    }

    if (possuiProximaDose) {
        if (!validarData(dados.proximaDose)) {
            return "Data da próxima dose inválida.";
        }

        if (dados.proximaDose < dados.dataAplicacao) {
            return "A próxima dose não pode ser anterior à aplicação.";
        }
    }

    if (
        dados.observacoes != null &&
        typeof dados.observacoes !== "string"
    ) {
        return "Observações inválidas.";
    }

    return null;
}

// Listar vacinas - [Mirela Santos]
async function listar(req, res) {
    try {
        const [vacinas] = await database.execute(`
            SELECT
                v.id,
                v.pet_id AS petId,
                p.nome AS petNome,
                v.nome,
                DATE_FORMAT(v.data_aplicacao, '%Y-%m-%d')
                    AS dataAplicacao,
                v.tipo_aplicacao AS tipoAplicacao,
                DATE_FORMAT(v.proxima_dose, '%Y-%m-%d')
                    AS proximaDose,
                v.observacoes
            FROM vacinas v
            INNER JOIN pets p ON v.pet_id = p.id
            ORDER BY v.data_aplicacao DESC, v.id DESC
        `);

        return res.json(vacinas);

    } catch (erro) {
        console.error("Erro ao listar vacinas:", erro);

        return res.status(500).json({
            mensagem: "Erro ao listar vacinas."
        });
    }
}

// Buscar vacina por ID - [Mirela Santos]
async function buscar(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        const [vacinas] = await database.execute(`
            SELECT
                id,
                pet_id AS petId,
                nome,
                DATE_FORMAT(data_aplicacao, '%Y-%m-%d')
                    AS dataAplicacao,
                tipo_aplicacao AS tipoAplicacao,
                DATE_FORMAT(proxima_dose, '%Y-%m-%d')
                    AS proximaDose,
                observacoes
            FROM vacinas
            WHERE id = ?
        `, [id]);

        if (vacinas.length === 0) {
            return res.status(404).json({
                mensagem: "Vacina não encontrada."
            });
        }

        return res.json(vacinas[0]);

    } catch (erro) {
        console.error("Erro ao buscar vacina:", erro);

        return res.status(500).json({
            mensagem: "Erro ao buscar vacina."
        });
    }
}

// Cadastrar vacina - [Mirela Santos]
async function criar(req, res) {
    try {
        const dados = req.body || {};
        const erroValidacao = validarDados(dados);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        const petId = validarId(dados.petId);

        const [pets] = await database.execute(
            "SELECT id FROM pets WHERE id = ?",
            [petId]
        );

        if (pets.length === 0) {
            return res.status(400).json({
                mensagem: "Pet não encontrado."
            });
        }

        const [resultado] = await database.execute(`
            INSERT INTO vacinas
            (
                pet_id,
                nome,
                data_aplicacao,
                tipo_aplicacao,
                proxima_dose,
                observacoes
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            petId,
            dados.nome.trim(),
            dados.dataAplicacao,
            dados.tipoAplicacao,
            dados.proximaDose || null,
            dados.observacoes || null
        ]);

        return res.status(201).json({
            mensagem: "Vacina cadastrada com sucesso.",
            id: resultado.insertId
        });

    } catch (erro) {
        console.error("Erro ao cadastrar vacina:", erro);

        return res.status(500).json({
            mensagem: "Erro ao cadastrar vacina."
        });
    }
}

// Atualizar vacina - [Mirela Santos]
async function atualizar(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        const [vacinas] = await database.execute(`
            SELECT
                id,
                pet_id AS petId,
                nome,
                DATE_FORMAT(data_aplicacao, '%Y-%m-%d')
                    AS dataAplicacao,
                tipo_aplicacao AS tipoAplicacao,
                DATE_FORMAT(proxima_dose, '%Y-%m-%d')
                    AS proximaDose,
                observacoes
            FROM vacinas
            WHERE id = ?
        `, [id]);

        if (vacinas.length === 0) {
            return res.status(404).json({
                mensagem: "Vacina não encontrada."
            });
        }

        const dados = {
            ...vacinas[0],
            ...(req.body || {})
        };

        const erroValidacao = validarDados(dados);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        const petId = validarId(dados.petId);

        const [pets] = await database.execute(
            "SELECT id FROM pets WHERE id = ?",
            [petId]
        );

        if (pets.length === 0) {
            return res.status(400).json({
                mensagem: "Pet não encontrado."
            });
        }

        await database.execute(`
            UPDATE vacinas
            SET pet_id = ?,
                nome = ?,
                data_aplicacao = ?,
                tipo_aplicacao = ?,
                proxima_dose = ?,
                observacoes = ?
            WHERE id = ?
        `, [
            petId,
            dados.nome.trim(),
            dados.dataAplicacao,
            dados.tipoAplicacao,
            dados.proximaDose || null,
            dados.observacoes || null,
            id
        ]);

        return res.json({
            mensagem: "Vacina atualizada com sucesso."
        });

    } catch (erro) {
        console.error("Erro ao atualizar vacina:", erro);

        return res.status(500).json({
            mensagem: "Erro ao atualizar vacina."
        });
    }
}

// Excluir vacina - [Mirela Santos]
async function excluir(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        const [resultado] = await database.execute(
            "DELETE FROM vacinas WHERE id = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Vacina não encontrada."
            });
        }

        return res.json({
            mensagem: "Vacina removida com sucesso."
        });

    } catch (erro) {
        console.error("Erro ao excluir vacina:", erro);

        return res.status(500).json({
            mensagem: "Erro ao excluir vacina."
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