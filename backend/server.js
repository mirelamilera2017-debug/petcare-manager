
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const authRoutes = require("./routes/authRoutes");
const tutorRoutes = require("./routes/tutorRoutes");
const petRoutes = require("./routes/petRoutes");
const produtoRoutes = require("./routes/produtoRoutes");
const servicoRoutes = require("./routes/servicoRoutes");
const agendamentoRoutes = require("./routes/agendamentoRoutes");
const financeiroRoutes = require("./routes/financeiroRoutes");
const vacinaRoutes = require("./routes/vacinaRoutes");

const swaggerDocument = require("./swagger");

const app = express();

// ==========================================
// CONFIGURAÇÃO CORS - [Mirela Santos]
// ==========================================

app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Permitir requisições JSON
app.use(express.json());

// ==========================================
// ROTA INICIAL - [Mirela Santos]
// ==========================================

app.get("/", (req, res) => {
    res.json({
        mensagem: "🐾 API PetCare Manager funcionando!",
        documentacao: "/api-docs"
    });
});

// ==========================================
// ROTAS DO SISTEMA - [Mirela Santos]
// ==========================================

app.use("/auth", authRoutes);
app.use("/tutores", tutorRoutes);
app.use("/pets", petRoutes);
app.use("/produtos", produtoRoutes);
app.use("/servicos", servicoRoutes);
app.use("/agendamentos", agendamentoRoutes);
app.use("/financeiro", financeiroRoutes);
app.use("/vacinas", vacinaRoutes);

// ==========================================
// SWAGGER COM AUTENTICAÇÃO PERSISTENTE
// [Mirela Santos]
// ==========================================

const swaggerOptions = {
    swaggerOptions: {
        persistAuthorization: true
    }
};

app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument, swaggerOptions)
);

// ==========================================
// INICIAR SERVIDOR - [Mirela Santos]
// ==========================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor iniciado em http://0.0.0.0:${PORT}`);
});
