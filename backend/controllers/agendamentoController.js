const database = require("../database");

// ==========================================
// CONTROLLER DE AGENDAMENTOS - PETCARE MANAGER
// [Mirela Santos]
// ==========================================

// CONSULTA COM RELACIONAMENTOS
const consulta = `
    SELECT
        a.id,
        p.tutor_id AS tutorId,
        a.pet_id AS petId,
        a.servico_id AS servicoId,
        DATE_FORMAT(a.data_agendamento, '%Y-%m-%d') AS data,
        TIME_FORMAT(a.data_agendamento, '%H:%i') AS hora,
        a.status,
        t.nome AS tutorNome,
        p.nome AS petNome,
        s.nome AS servicoNome,
        s.preco AS valorTotal
    FROM agendamentos a
    INNER JOIN pets p ON a.pet_id = p.id
    LEFT JOIN tutores t ON p.tutor_id = t.id
    INNER JOIN servicos s ON a.servico_id = s.id
`;

// BUSCAR REGISTRO AUXILIAR
async function buscarRegistro(id) {
    const [registros] = await database.query(
        consulta + " WHERE a.id = ?",
        [id]
    );

    return registros[0];
}

// TRATAR ERROS
function tratarErro(res, erro) {
    console.error(erro);

    if (erro.code === "ER_NO_REFERENCED_ROW_2") {
        return res.status(400).json({
            mensagem: "Pet ou serviço inválido."
        });
    }

    return res.status(500).json({
        mensagem: "Erro interno no servidor."
    });
}

// VALIDAR DADOS
async function validarDados(body) {
    const { tutorId, petId, servicoId, data, hora } = body;

    if (
        !Number.isInteger(Number(tutorId)) ||
        Number(tutorId) <= 0 ||
        !Number.isInteger(Number(petId)) ||
        Number(petId) <= 0 ||
        !Number.isInteger(Number(servicoId)) ||
        Number(servicoId) <= 0 ||
        typeof data !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data) ||
        typeof hora !== "string" ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)
    ) {
        return "Informe tutor, pet, serviço, data e hora válidos.";
    }

    const dataValidada = new Date(data + "T00:00:00Z");

    if (
        Number.isNaN(dataValidada.getTime()) ||
        dataValidada.toISOString().slice(0, 10) !== data
    ) {
        return "Data inválida.";
    }

    const [tutores] = await database.query(
        "SELECT id FROM tutores WHERE id = ?",
        [tutorId]
    );

    if (!tutores.length) {
        return "Tutor não encontrado.";
    }

    const [pets] = await database.query(
        "SELECT id, tutor_id FROM pets WHERE id = ?",
        [petId]
    );

    if (!pets.length) {
        return "Pet não encontrado.";
    }

    if (Number(pets[0].tutor_id) !== Number(tutorId)) {
        return "O pet não pertence ao tutor informado.";
    }

    const [servicos] = await database.query(
        "SELECT id FROM servicos WHERE id = ?",
        [servicoId]
    );

    if (!servicos.length) {
        return "Serviço não encontrado.";
    }

    return null;
}

// LISTAR AGENDAMENTOS
async function listar(req, res) {
    try {
        const [agendamentos] = await database.query(
            consulta + " ORDER BY a.id"
        );

        return res.status(200).json(agendamentos);

    } catch (erro) {
        return tratarErro(res, erro);
    }
}

// BUSCAR AGENDAMENTO POR ID
async function buscar(req, res) {
    try {
        const agendamento = await buscarRegistro(req.params.id);

        if (!agendamento) {
            return res.status(404).json({
                mensagem: "Agendamento não encontrado."
            });
        }

        return res.status(200).json(agendamento);

    } catch (erro) {
        return tratarErro(res, erro);
    }
}

// CADASTRAR AGENDAMENTO
async function criar(req, res) {
    try {
        const erroValidacao = await validarDados(req.body);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        const { petId, servicoId, data, hora } = req.body;
        const status = req.body.status || "Agendado";

        if (!["Agendado", "Cancelado", "Finalizado"].includes(status)) {
            return res.status(400).json({
                mensagem: "Status inválido."
            });
        }

        const dataAgendamento = `${data} ${hora}:00`;

        const [resultado] = await database.query(
            `INSERT INTO agendamentos
            (pet_id, servico_id, data_agendamento, status)
            VALUES (?, ?, ?, ?)`,
            [petId, servicoId, dataAgendamento, status]
        );

        const agendamento = await buscarRegistro(
            resultado.insertId
        );

        return res.status(201).json({
            mensagem: "Agendamento cadastrado com sucesso.",
            agendamento
        });

    } catch (erro) {
        return tratarErro(res, erro);
    }
}

// ATUALIZAR AGENDAMENTO
async function atualizar(req, res) {
    try {
        const id = req.params.id;
        const existente = await buscarRegistro(id);

        if (!existente) {
            return res.status(404).json({
                mensagem: "Agendamento não encontrado."
            });
        }

        const erroValidacao = await validarDados(req.body);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        const { petId, servicoId, data, hora } = req.body;
        const status = req.body.status || existente.status;

        if (!["agendado", "cancelado", "finalizado"].includes(
            String(status).toLowerCase()
        )) {
            return res.status(400).json({
                mensagem: "Status inválido."
            });
        }

        const dataAgendamento = `${data} ${hora}:00`;

        await database.query(
            `UPDATE agendamentos
            SET pet_id = ?,
                servico_id = ?,
                data_agendamento = ?,
                status = ?
            WHERE id = ?`,
            [petId, servicoId, dataAgendamento, status, id]
        );

        const agendamento = await buscarRegistro(id);

        return res.status(200).json({
            mensagem: "Agendamento atualizado com sucesso.",
            agendamento
        });

    } catch (erro) {
        return tratarErro(res, erro);
    }
}

// CANCELAR AGENDAMENTO
async function cancelar(req, res) {
    try {
        const id = req.params.id;

        if (!(await buscarRegistro(id))) {
            return res.status(404).json({
                mensagem: "Agendamento não encontrado."
            });
        }

        await database.query(
            "UPDATE agendamentos SET status = ? WHERE id = ?",
            ["Cancelado", id]
        );

        const agendamento = await buscarRegistro(id);

        return res.status(200).json({
            mensagem: "Agendamento cancelado com sucesso.",
            agendamento
        });

    } catch (erro) {
        return tratarErro(res, erro);
    }
}

// FINALIZAR AGENDAMENTO
async function finalizar(req, res) {
    try {
        const id = req.params.id;

        if (!(await buscarRegistro(id))) {
            return res.status(404).json({
                mensagem: "Agendamento não encontrado."
            });
        }

        await database.query(
            "UPDATE agendamentos SET status = ? WHERE id = ?",
            ["Finalizado", id]
        );

        const agendamento = await buscarRegistro(id);

        return res.status(200).json({
            mensagem: "Agendamento finalizado com sucesso.",
            agendamento
        });

    } catch (erro) {
        return tratarErro(res, erro);
    }
}

// EXCLUIR AGENDAMENTO
async function excluir(req, res) {
    try {
        const [resultado] = await database.query(
            "DELETE FROM agendamentos WHERE id = ?",
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Agendamento não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Agendamento removido com sucesso."
        });

    } catch (erro) {
        return tratarErro(res, erro);
    }
}

// EXPORTAR FUNÇÕES
module.exports = {
    listar,
    buscar,
    criar,
    atualizar,
    cancelar,
    finalizar,
    excluir
};