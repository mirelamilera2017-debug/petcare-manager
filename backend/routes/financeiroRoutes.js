const express = require("express");
const router = express.Router();

const financeiroController = require("../controllers/financeiroController");
const { verificarToken } = require("../middlewares/authMiddleware");

// Rotas financeiras - [Mirela Santos]

router.get("/resumo", verificarToken, financeiroController.resumo);

router.get("/", verificarToken, financeiroController.listar);

router.get("/:id", verificarToken, financeiroController.buscar);

router.post("/", verificarToken, financeiroController.criar);

router.put("/:id", verificarToken, financeiroController.atualizar);

router.delete("/:id", verificarToken, financeiroController.excluir);

module.exports = router;