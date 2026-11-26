
const express = require("express");
const router = express.Router();

const vacinaController = require("../controllers/vacinaController");
const { verificarToken } = require("../middlewares/authMiddleware");

// Rotas de vacinação - [Mirela Santos]

router.get("/", verificarToken, vacinaController.listar);
router.get("/:id", verificarToken, vacinaController.buscar);
router.post("/", verificarToken, vacinaController.criar);
router.put("/:id", verificarToken, vacinaController.atualizar);
router.delete("/:id", verificarToken, vacinaController.excluir);

module.exports = router;
