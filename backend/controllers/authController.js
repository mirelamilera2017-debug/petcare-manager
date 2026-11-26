
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const database = require("../database");
const { SECRET } = require("../middlewares/authMiddleware");

// Cadastrar um novo usuário - [Mirela Santos]
async function cadastrar(req, res) {
    try {
        const { nome, email, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({
                mensagem: "Preencha nome, e-mail e senha"
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        // Verificar se o e-mail já está cadastrado
        const [usuarios] = await database.execute(
            "SELECT id FROM usuarios WHERE email = ?",
            [emailNormalizado]
        );

        if (usuarios.length > 0) {
            return res.status(400).json({
                mensagem: "Este e-mail já está cadastrado"
            });
        }

        // Criptografar a senha
        const senhaCriptografada = await bcrypt.hash(senha, 8);

        // Salvar usuário no MySQL
        const [resultado] = await database.execute(
            "INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)",
            [nome, emailNormalizado, senhaCriptografada]
        );

        return res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso",
            usuario: {
                id: resultado.insertId,
                nome,
                email: emailNormalizado
            }
        });

    } catch (erro) {
        console.error("Erro ao cadastrar usuário:", erro);

        if (erro.code === "ER_DUP_ENTRY") {
            return res.status(400).json({
                mensagem: "Este e-mail já está cadastrado"
            });
        }

        return res.status(500).json({
            mensagem: "Erro interno ao cadastrar usuário"
        });
    }
}

// Autenticar usuário e gerar JWT - [Mirela Santos]
async function login(req, res) {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({
                mensagem: "Informe e-mail e senha"
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        // Buscar usuário no MySQL
        const [usuarios] = await database.execute(
            "SELECT id, nome, email, senha FROM usuarios WHERE email = ?",
            [emailNormalizado]
        );

        if (usuarios.length === 0) {
            return res.status(404).json({
                mensagem: "Usuário não encontrado"
            });
        }

        const usuario = usuarios[0];

        // Verificar senha criptografada
        const senhaValida = await bcrypt.compare(
            senha,
            usuario.senha
        );

        if (!senhaValida) {
            return res.status(401).json({
                mensagem: "Senha inválida"
            });
        }

        // Gerar token JWT
        const token = jwt.sign(
            {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            },
            SECRET,
            { expiresIn: "2h" }
        );

        return res.status(200).json({
            mensagem: "Login realizado com sucesso",
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            }
        });

    } catch (erro) {
        console.error("Erro ao realizar login:", erro);

        return res.status(500).json({
            mensagem: "Erro interno ao realizar login"
        });
    }
}

module.exports = { cadastrar, login };
