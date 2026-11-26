// ==========================================
// API PETCARE MANAGER
// Documentação Swagger - OpenAPI 3.0
// ==========================================

const swaggerDocument = {
    openapi: "3.0.0",

    info: {
        title: "API PetCare Manager",
        version: "1.0.0",
        description: "Sistema Fullstack para gerenciamento de PetShop"
    },

    servers: [
        {
            url: "http://localhost:3000",
            description: "Servidor local"
        }
    ],

    // ==========================================
    // AUTENTICAÇÃO JWT - [Mirela Santos]
    // ==========================================

    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
                description: "Informe o token JWT gerado no login."
            }
        }
    },

    security: [
        {
            bearerAuth: []
        }
    ],

    paths: {

        // ==========================================
        // AUTENTICAÇÃO
        // ==========================================

        "/auth/cadastro": {
            post: {
                tags: ["Autenticação"],
                summary: "Cadastrar usuário",
                security: [],

                requestBody: criarBody(
                    ["nome", "email", "senha"],
                    {
                        nome: {
                            type: "string",
                            example: "Usuario Teste"
                        },
                        email: {
                            type: "string",
                            format: "email",
                            example: "usuario.teste@example.com"
                        },
                        senha: {
                            type: "string",
                            format: "password",
                            example: "Teste@123456"
                        }
                    }
                ),

                responses: {
                    201: {
                        description: "Usuário cadastrado com sucesso."
                    },
                    400: {
                        description: "Dados inválidos ou e-mail já cadastrado."
                    },
                    500: {
                        description: "Erro interno do servidor."
                    }
                }
            }
        },

        "/auth/login": {
            post: {
                tags: ["Autenticação"],
                summary: "Login do usuário",
                security: [],

                requestBody: criarBody(
                    ["email", "senha"],
                    {
                        email: {
                            type: "string",
                            format: "email",
                            example: "usuario.teste@example.com"
                        },
                        senha: {
                            type: "string",
                            format: "password",
                            example: "Teste@123456"
                        }
                    }
                ),

                responses: {
                    200: {
                        description: "Login realizado com sucesso. Retorna token JWT."
                    },
                    400: {
                        description: "Dados inválidos."
                    },
                    401: {
                        description: "Senha inválida."
                    },
                    404: {
                        description: "Usuário não encontrado."
                    },
                    500: {
                        description: "Erro interno do servidor."
                    }
                }
            }
        },

        // ==========================================
        // TUTORES - [Mirela Santos]
        // ==========================================

        "/tutores": {
            get: {
                tags: ["Tutores"],
                summary: "Listar tutores",
                responses: respostasListagem("tutores")
            },

            post: {
                tags: ["Tutores"],
                summary: "Cadastrar tutor",

                requestBody: criarBody(
                    ["nome", "telefone", "endereco"],
                    {
                        nome: {
                            type: "string",
                            example: "Maria Silva"
                        },
                        telefone: {
                            type: "string",
                            example: "(81) 99999-0000"
                        },
                        endereco: {
                            type: "string",
                            example: "Boa Viagem, Recife"
                        }
                    }
                ),

                responses: respostasCadastro("Tutor")
            }
        },

        "/tutores/{id}": {
            parameters: criarParametroId("tutor"),

            get: {
                tags: ["Tutores"],
                summary: "Buscar tutor",
                responses: respostasBusca("Tutor")
            },

            put: {
                tags: ["Tutores"],
                summary: "Atualizar tutor",

                requestBody: criarBody(
                    ["nome", "telefone", "endereco"],
                    {
                        nome: {
                            type: "string",
                            example: "Maria Souza"
                        },
                        telefone: {
                            type: "string",
                            example: "(81) 98888-0000"
                        },
                        endereco: {
                            type: "string",
                            example: "Candeias, Jaboatão"
                        }
                    }
                ),

                responses: respostasAtualizacao("Tutor")
            },

            delete: {
                tags: ["Tutores"],
                summary: "Excluir tutor",
                responses: respostasExclusao("Tutor", true)
            }
        },

        // ==========================================
        // PETS - [Mirela Santos]
        // ==========================================

        "/pets": {
            get: {
                tags: ["Pets"],
                summary: "Listar pets",
                responses: respostasListagem("pets")
            },

            post: {
                tags: ["Pets"],
                summary: "Cadastrar pet",

                requestBody: criarBody(
                    ["nome", "especie", "raca", "sexo", "tutorId"],
                    {
                        nome: {
                            type: "string",
                            example: "Luna"
                        },
                        especie: {
                            type: "string",
                            example: "Cachorro"
                        },
                        raca: {
                            type: "string",
                            example: "Shih Tzu"
                        },
                        idade: {
                            type: "integer",
                            example: 3
                        },
                        sexo: {
                            type: "string",
                            example: "Fêmea"
                        },
                        tutorId: {
                            type: "integer",
                            example: 2
                        }
                    }
                ),

                responses: respostasCadastro("Pet")
            }
        },

        "/pets/{id}": {
            parameters: criarParametroId("pet"),

            get: {
                tags: ["Pets"],
                summary: "Buscar pet",
                responses: respostasBusca("Pet")
            },

            put: {
                tags: ["Pets"],
                summary: "Atualizar pet",

                requestBody: criarBody(
                    [],
                    {
                        nome: {
                            type: "string",
                            example: "Luna Maria"
                        },
                        especie: {
                            type: "string",
                            example: "Cachorro"
                        },
                        raca: {
                            type: "string",
                            example: "Shih Tzu"
                        },
                        idade: {
                            type: "integer",
                            example: 4
                        },
                        sexo: {
                            type: "string",
                            example: "Fêmea"
                        },
                        tutorId: {
                            type: "integer",
                            example: 2
                        }
                    }
                ),

                responses: respostasAtualizacao("Pet")
            },

            delete: {
                tags: ["Pets"],
                summary: "Excluir pet",
                responses: respostasExclusao("Pet", true)
            }
        },

        // ==========================================
        // PRODUTOS - [Mirela Santos]
        // ==========================================

        "/produtos": {
            get: {
                tags: ["Produtos"],
                summary: "Listar produtos",
                responses: respostasListagem("produtos")
            },

            post: {
                tags: ["Produtos"],
                summary: "Cadastrar produto",

                requestBody: criarBody(
                    ["nome", "descricao", "preco", "estoque"],
                    {
                        nome: {
                            type: "string",
                            example: "Ração Golden"
                        },
                        descricao: {
                            type: "string",
                            example: "Ração para cães adultos 15kg"
                        },
                        preco: {
                            type: "number",
                            example: 159.90
                        },
                        estoque: {
                            type: "integer",
                            example: 20
                        }
                    }
                ),

                responses: respostasCadastro("Produto")
            }
        },

        "/produtos/{id}": {
            parameters: criarParametroId("produto"),

            get: {
                tags: ["Produtos"],
                summary: "Buscar produto",
                responses: respostasBusca("Produto")
            },

            put: {
                tags: ["Produtos"],
                summary: "Atualizar produto",

                requestBody: criarBody(
                    ["nome", "descricao", "preco", "estoque"],
                    {
                        nome: {
                            type: "string",
                            example: "Ração Premium"
                        },
                        descricao: {
                            type: "string",
                            example: "Ração para cães adultos 15kg"
                        },
                        preco: {
                            type: "number",
                            example: 179.90
                        },
                        estoque: {
                            type: "integer",
                            example: 15
                        }
                    }
                ),

                responses: respostasAtualizacao("Produto")
            },

            delete: {
                tags: ["Produtos"],
                summary: "Excluir produto",
                responses: respostasExclusao("Produto")
            }
        },

        // ==========================================
        // SERVIÇOS - [Mirela Santos]
        // ==========================================

        "/servicos": {
            get: {
                tags: ["Serviços"],
                summary: "Listar serviços",
                responses: respostasListagem("serviços")
            },

            post: {
                tags: ["Serviços"],
                summary: "Cadastrar serviço",

                requestBody: criarBody(
                    ["nome", "descricao", "preco"],
                    {
                        nome: {
                            type: "string",
                            example: "Banho e Tosa"
                        },
                        descricao: {
                            type: "string",
                            example: "Banho completo e tosa higiênica"
                        },
                        preco: {
                            type: "number",
                            example: 80.00
                        }
                    }
                ),

                responses: respostasCadastro("Serviço")
            }
        },

        "/servicos/{id}": {
            parameters: criarParametroId("serviço"),

            get: {
                tags: ["Serviços"],
                summary: "Buscar serviço",
                responses: respostasBusca("Serviço")
            },

            put: {
                tags: ["Serviços"],
                summary: "Atualizar serviço",

                requestBody: criarBody(
                    ["nome", "descricao", "preco"],
                    {
                        nome: {
                            type: "string",
                            example: "Banho e Tosa Premium"
                        },
                        descricao: {
                            type: "string",
                            example: "Banho, tosa e hidratação"
                        },
                        preco: {
                            type: "number",
                            example: 120.00
                        }
                    }
                ),

                responses: respostasAtualizacao("Serviço")
            },

            delete: {
                tags: ["Serviços"],
                summary: "Excluir serviço",
                responses: respostasExclusao("Serviço", true)
            }
        },

        // ==========================================
        // AGENDAMENTOS - [Mirela Santos]
        // ==========================================

        "/agendamentos": {
            get: {
                tags: ["Agendamentos"],
                summary: "Listar agendamentos",
                responses: respostasListagem("agendamentos")
            },

            post: {
                tags: ["Agendamentos"],
                summary: "Cadastrar agendamento",

                requestBody: criarBody(
                    ["tutorId", "petId", "servicoId", "data", "hora"],
                    {
                        tutorId: {
                            type: "integer",
                            example: 2
                        },
                        petId: {
                            type: "integer",
                            example: 2
                        },
                        servicoId: {
                            type: "integer",
                            example: 2
                        },
                        data: {
                            type: "string",
                            format: "date",
                            example: "2026-11-28"
                        },
                        hora: {
                            type: "string",
                            example: "14:00"
                        },
                        status: {
                            type: "string",
                            example: "Agendado"
                        }
                    }
                ),

                responses: respostasCadastro("Agendamento")
            }
        },

        "/agendamentos/{id}": {
            parameters: criarParametroId("agendamento"),

            get: {
                tags: ["Agendamentos"],
                summary: "Buscar agendamento",
                responses: respostasBusca("Agendamento")
            },

            put: {
                tags: ["Agendamentos"],
                summary: "Atualizar agendamento",

                requestBody: criarBody(
                    ["tutorId", "petId", "servicoId", "data", "hora", "status"],
                    {
                        tutorId: {
                            type: "integer",
                            example: 2
                        },
                        petId: {
                            type: "integer",
                            example: 2
                        },
                        servicoId: {
                            type: "integer",
                            example: 2
                        },
                        data: {
                            type: "string",
                            format: "date",
                            example: "2026-11-29"
                        },
                        hora: {
                            type: "string",
                            example: "15:30"
                        },
                        status: {
                            type: "string",
                            example: "Agendado"
                        }
                    }
                ),

                responses: respostasAtualizacao("Agendamento")
            },

            delete: {
                tags: ["Agendamentos"],
                summary: "Excluir agendamento",
                responses: respostasExclusao("Agendamento")
            }
        },

        "/agendamentos/{id}/cancelar": {
            parameters: criarParametroId("agendamento"),

            patch: {
                tags: ["Agendamentos"],
                summary: "Cancelar agendamento",
                responses: respostasAtualizacao("Agendamento")
            }
        },

        "/agendamentos/{id}/finalizar": {
            parameters: criarParametroId("agendamento"),

            patch: {
                tags: ["Agendamentos"],
                summary: "Finalizar agendamento",
                responses: respostasAtualizacao("Agendamento")
            }
        }
    }
};

// ==========================================
// FUNÇÕES AUXILIARES - [Mirela Santos]
// ==========================================

// Criar parâmetro ID
function criarParametroId(entidade) {
    return [
        {
            name: "id",
            in: "path",
            required: true,
            schema: {
                type: "integer",
                minimum: 1
            },
            description: `ID do ${entidade}`
        }
    ];
}

// Criar corpo da requisição
function criarBody(camposObrigatorios, propriedades) {
    const schema = {
        type: "object",
        properties: propriedades
    };

    if (camposObrigatorios.length > 0) {
        schema.required = camposObrigatorios;
    }

    return {
        required: true,
        content: {
            "application/json": {
                schema
            }
        }
    };
}

// Respostas de listagem
function respostasListagem(entidade) {
    return {
        200: {
            description: `Lista de ${entidade} retornada.`
        },
        401: {
            description: "Token inválido ou ausente."
        },
        500: {
            description: `Erro ao listar ${entidade}.`
        }
    };
}

// Respostas de cadastro
function respostasCadastro(entidade) {
    return {
        201: {
            description: `${entidade} cadastrado com sucesso.`
        },
        400: {
            description: "Dados inválidos."
        },
        401: {
            description: "Token inválido ou ausente."
        },
        500: {
            description: "Erro interno do servidor."
        }
    };
}

// Respostas de busca
function respostasBusca(entidade) {
    return {
        200: {
            description: `${entidade} encontrado.`
        },
        400: {
            description: "ID inválido."
        },
        401: {
            description: "Token inválido ou ausente."
        },
        404: {
            description: `${entidade} não encontrado.`
        },
        500: {
            description: "Erro interno do servidor."
        }
    };
}

// Respostas de atualização
function respostasAtualizacao(entidade) {
    return {
        200: {
            description: `${entidade} atualizado com sucesso.`
        },
        400: {
            description: "Dados inválidos."
        },
        401: {
            description: "Token inválido ou ausente."
        },
        404: {
            description: `${entidade} não encontrado.`
        },
        500: {
            description: "Erro interno do servidor."
        }
    };
}

// Respostas de exclusão
function respostasExclusao(entidade, possuiVinculos = false) {
    const respostas = {
        200: {
            description: `${entidade} removido com sucesso.`
        },
        400: {
            description: "ID inválido."
        },
        401: {
            description: "Token inválido ou ausente."
        },
        404: {
            description: `${entidade} não encontrado.`
        },
        500: {
            description: "Erro interno do servidor."
        }
    };

    if (possuiVinculos) {
        respostas[409] = {
            description: `${entidade} possui registros vinculados.`
        };
    }

    return respostas;
}

// ==========================================
// EXPORTAÇÃO DA DOCUMENTAÇÃO
// ==========================================
// ==========================================
// VACINAÇÃO - [Mirela Santos]
// ==========================================

const camposVacina = {
    petId: {
        type: "integer",
        example: 2
    },

    nome: {
        type: "string",
        maxLength: 100,
        example: "Vacina Antirrábica"
    },

    dataAplicacao: {
        type: "string",
        format: "date",
        example: "2026-11-26"
    },

    tipoAplicacao: {
        type: "string",
        enum: [
            "dose_unica",
            "reforco",
            "sem_previsao"
        ],
        description:
            "Define se a vacina possui dose única, reforço ou nenhuma previsão de nova aplicação.",
        example: "reforco"
    },

    proximaDose: {
        type: "string",
        format: "date",
        nullable: true,
        description:
            "Obrigatória para reforço. Deve ser nula para dose única ou sem previsão.",
        example: "2027-11-26"
    },

    observacoes: {
        type: "string",
        nullable: true,
        example: "Vacinação realizada com sucesso."
    }
};

swaggerDocument.paths["/vacinas"] = {
    get: {
        tags: ["Vacinação"],
        summary: "Listar vacinas",
        description:
            "Lista os registros de vacinação, incluindo o tipo de aplicação e a previsão da próxima dose.",
        responses: respostasListagem("vacinas")
    },

    post: {
        tags: ["Vacinação"],
        summary: "Cadastrar vacina",

        description:
            "Permite registrar vacinas de dose única, com reforço ou sem previsão de nova aplicação.",

        requestBody: criarBody(
            [
                "petId",
                "nome",
                "dataAplicacao",
                "tipoAplicacao"
            ],
            camposVacina
        ),

        responses: respostasCadastro("Vacina")
    }
};

swaggerDocument.paths["/vacinas/{id}"] = {
    parameters: criarParametroId(
        "registro de vacinação"
    ),

    get: {
        tags: ["Vacinação"],
        summary: "Buscar vacina por ID",
        responses: respostasBusca("Vacina")
    },

    put: {
        tags: ["Vacinação"],
        summary: "Atualizar vacina",

        description:
            "Permite atualizar os dados da vacina, o tipo de aplicação e a próxima dose.",

        requestBody: criarBody(
            [],
            camposVacina
        ),

        responses: respostasAtualizacao("Vacina")
    },

    delete: {
        tags: ["Vacinação"],
        summary: "Excluir vacina",
        responses: respostasExclusao("Vacina")
    }
};
// ==========================================
// FINANCEIRO - [Mirela Santos]
// ==========================================

const camposFinanceiro = {
    descricao: {
        type: "string",
        maxLength: 150,
        example: "Banho e Tosa"
    },

    tipo: {
        type: "string",
        enum: ["receita", "despesa", "operacao"],
        description: "Tipo de movimentação financeira.",
        example: "operacao"
    },

    categoria: {
        type: "string",
        maxLength: 100,
        example: "Serviços"
    },

    valor: {
        type: "number",
        minimum: 0,
        exclusiveMinimum: true,
        maximum: 99999999.99,
        description: "Valor recebido ou valor da despesa.",
        example: 80.00
    },

    custo: {
        type: "number",
        minimum: 0,
        maximum: 99999999.99,
        default: 0,
        description: "Custo direto da operação. Para receitas e despesas avulsas, deve ser zero.",
        example: 15.00
    },

    dataMovimentacao: {
        type: "string",
        format: "date",
        example: "2026-11-26"
    }
};

const camposObrigatoriosFinanceiro = [
    "descricao",
    "tipo",
    "categoria",
    "valor",
    "dataMovimentacao"
];

// Resumo financeiro - [Mirela Santos]

swaggerDocument.paths["/financeiro/resumo"] = {
    get: {
        tags: ["Financeiro"],

        summary: "Consultar resumo financeiro",

        description: "Retorna receitas, despesas, custos diretos, resultado bruto, resultado estimado, saldo e margem percentual.",

        responses: {
            200: {
                description: "Resumo financeiro retornado com sucesso."
            },

            401: {
                description: "Token inválido ou ausente."
            },

            500: {
                description: "Erro ao consultar resumo financeiro."
            }
        }
    }
};

// Listar e cadastrar movimentações - [Mirela Santos]

swaggerDocument.paths["/financeiro"] = {
    get: {
        tags: ["Financeiro"],

        summary: "Listar movimentações financeiras",

        description: "Lista receitas, despesas e operações financeiras, incluindo seus custos e resultados.",

        responses: respostasListagem("movimentações")
    },

    post: {
        tags: ["Financeiro"],

        summary: "Cadastrar movimentação financeira",

        description: "Permite cadastrar receitas avulsas, despesas administrativas e operações com custos diretos.",

        requestBody: criarBody(
            camposObrigatoriosFinanceiro,
            camposFinanceiro
        ),

        responses: respostasCadastro("Registro financeiro")
    }
};

// Buscar, atualizar e excluir movimentações
// [Mirela Santos]

swaggerDocument.paths["/financeiro/{id}"] = {
    parameters: criarParametroId("registro financeiro"),

    get: {
        tags: ["Financeiro"],

        summary: "Buscar movimentação por ID",

        responses: respostasBusca("Registro financeiro")
    },

    put: {
        tags: ["Financeiro"],

        summary: "Atualizar movimentação financeira",

        description: "Atualiza os dados da movimentação, incluindo o valor e o custo direto.",

        requestBody: criarBody(
            camposObrigatoriosFinanceiro,
            camposFinanceiro
        ),

        responses: respostasAtualizacao("Registro financeiro")
    },

    delete: {
        tags: ["Financeiro"],

        summary: "Excluir movimentação financeira",

        responses: respostasExclusao("Registro financeiro")
    }
};

// ==========================================
// EXPORTAÇÃO DA DOCUMENTAÇÃO
// ==========================================
module.exports = swaggerDocument;