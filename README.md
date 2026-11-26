# PetCare Manager

Sistema Full Stack desenvolvido para o gerenciamento
administrativo, operacional e financeiro de um Pet Shop.

## Objetivo

Desenvolver uma aplicação web integrada para centralizar
o gerenciamento de tutores, animais, produtos, serviços,
agendamentos, vacinação e movimentações financeiras.

O sistema utiliza uma API REST desenvolvida com Node.js
e Express, banco de dados relacional MySQL, autenticação
JWT e documentação de endpoints com Swagger.

---

## Tecnologias Utilizadas

### Frontend

- HTML5
- CSS3
- JavaScript
- Fetch API
- Lucide Icons

### Backend

- Node.js
- Express
- JWT (JSON Web Token)
- CORS
- Swagger

### Banco de Dados

- MySQL
- MySQL Workbench

### Ferramentas de Desenvolvimento

- Visual Studio Code
- Git
- GitHub
- Live Server

---

## Funcionalidades

### Autenticação

- Cadastro de usuários.
- Login de usuários.
- Autenticação por token JWT.
- Proteção de rotas privadas.
- Encerramento de sessão.

### Dashboard Administrativo

- Indicadores administrativos.
- Quantidade de tutores e pets cadastrados.
- Quantidade de produtos e serviços.
- Monitoramento de agendamentos.
- Indicadores de vacinação.
- Indicadores de desempenho financeiro.
- Gráfico comparativo de receitas, despesas e custos.
- Atalhos de acesso rápido aos módulos.

### Gerenciamento de Tutores

- Cadastro de tutores.
- Listagem de registros.
- Pesquisa de tutores.
- Atualização de informações.
- Exclusão de registros.

### Gerenciamento de Pets

- Cadastro de animais.
- Associação entre pets e tutores.
- Listagem de animais.
- Atualização de informações.
- Exclusão de registros.

### Gerenciamento de Produtos

- Cadastro de produtos.
- Registro de preços.
- Controle de quantidade em estoque.
- Listagem de produtos.
- Atualização e exclusão de registros.

### Gerenciamento de Serviços

- Cadastro de serviços.
- Registro de descrições e valores.
- Listagem de serviços.
- Atualização e exclusão de registros.

### Gerenciamento de Agendamentos

- Cadastro de agendamentos.
- Associação entre tutores, pets e serviços.
- Registro de datas e horários.
- Controle de status.
- Finalização de agendamentos.
- Cancelamento de agendamentos.
- Atualização e exclusão de registros.

### Gerenciamento de Vacinação

- Cadastro de vacinas aplicadas.
- Associação da vacinação ao pet.
- Registro da data de aplicação.
- Controle do tipo de aplicação.
- Registro da próxima dose.
- Registro de observações.
- Histórico de vacinação.
- Pesquisa, atualização e exclusão de registros.
- Monitoramento de próximas doses.
- Identificação de doses previstas para o dia.
- Identificação de previsões vencidas.
- Identificação de registros sem próxima dose.

Tipos de aplicação disponíveis:

- Dose única.
- Reforço.
- Sem previsão.

### Gerenciamento Financeiro

- Cadastro de receitas.
- Cadastro de despesas.
- Cadastro de operações com receita e custo direto.
- Classificação de movimentações por categoria.
- Histórico de movimentações financeiras.
- Pesquisa e filtragem de registros.
- Atualização e exclusão de movimentações.
- Cálculo automático de indicadores financeiros.

Indicadores disponíveis:

- Total de receitas.
- Despesas gerais.
- Custos diretos.
- Saldo de movimentações.
- Resultado bruto.
- Resultado estimado.
- Margem estimada.

---

## Arquitetura do Sistema

O projeto utiliza uma arquitetura cliente-servidor,
com separação entre frontend, backend e banco de dados.

### Frontend

Responsável pela interface do usuário, apresentação
dos dados, formulários e interação com a API REST.

### Backend

Responsável pelas regras de negócio, validações,
autenticação, processamento das requisições HTTP
e comunicação com o banco de dados.

### Banco de Dados

Responsável pelo armazenamento persistente dos dados,
utilizando o sistema gerenciador MySQL.

### Fluxo de Comunicação

Frontend → API REST → Backend → MySQL

MySQL → Backend → API REST → Frontend

---

## Estrutura do Projeto

```text
PETSHOP-FULLSTACK
│
├── backend
│   ├── controllers
│   ├── middlewares
│   ├── routes
│   ├── database.js
│   ├── server.js
│   ├── swagger.js
│   └── package.json
│
├── frontend
│   ├── css
│   │   ├── style.css
│   │   └── modern.css
│   ├── js
│   ├── login.html
│   ├── dashboard.html
│   ├── tutores.html
│   ├── pets.html
│   ├── produtos.html
│   ├── servicos.html
│   ├── agendamentos.html
│   ├── vacinas.html
│   └── financeiro.html
│
└── README.md
```

---

## Banco de Dados

O sistema utiliza MySQL para armazenamento persistente
das informações cadastradas na aplicação.

A comunicação entre o backend e o banco de dados
é realizada por meio do arquivo `database.js`.

O banco de dados contempla informações relacionadas a:

- Usuários.
- Tutores.
- Pets.
- Produtos.
- Serviços.
- Agendamentos.
- Vacinação.
- Movimentações financeiras.

São utilizadas consultas SQL parametrizadas nas
operações do módulo de vacinação, contribuindo para
a segurança das consultas ao banco de dados.

---

## Segurança e Autenticação

O sistema utiliza JWT (JSON Web Token) para autenticação
dos usuários e proteção das rotas privadas.

O backend utiliza middlewares de autenticação para
verificar a validade do token nas rotas protegidas.

As informações recebidas pela API passam por validações
de acordo com as regras de negócio implementadas.

---

## Pré-requisitos

Para executar o projeto, é necessário possuir:

- Node.js.
- NPM.
- MySQL Server.
- Visual Studio Code.
- Extensão Live Server.

O MySQL Workbench pode ser utilizado para administrar
e consultar o banco de dados.

---

## Como Executar o Projeto

### 1. Configurar o Banco de Dados

Crie o banco de dados MySQL e importe a estrutura SQL
correspondente ao projeto.

Configure as credenciais de conexão utilizadas pelo
backend de acordo com o ambiente local.

Não compartilhe senhas ou credenciais em
repositórios públicos.

### 2. Executar o Backend

Abra o terminal na pasta principal do projeto:

```bash
cd backend
npm install
npm run dev
```

O servidor estará disponível em:

http://localhost:3000

### 3. Executar o Frontend

Abra o arquivo:

```text
frontend/login.html
```

Clique com o botão direito no arquivo e selecione:

```text
Open with Live Server
```

Com o backend e o MySQL em execução, será possível
acessar as funcionalidades do sistema.

---

## Documentação da API

A documentação da API REST foi desenvolvida
utilizando Swagger.

Com o backend em execução, acesse:

http://localhost:3000/api-docs

O Swagger permite consultar os endpoints documentados,
visualizar parâmetros e realizar requisições HTTP.

---

## Comunicação entre Frontend e Backend

A comunicação é realizada por meio da Fetch API,
utilizando requisições HTTP e dados no formato JSON.

Os principais métodos HTTP utilizados são:

| Método | Finalidade |
|--------|------------|
| GET | Consultar registros |
| POST | Cadastrar registros |
| PUT | Atualizar registros |
| DELETE | Excluir registros |

---

## Interface do Sistema

A interface foi desenvolvida com foco na organização,
usabilidade e padronização visual.

O sistema apresenta:

- Menu lateral de navegação.
- Dashboard administrativo.
- Cards de indicadores.
- Gráfico financeiro.
- Formulários de cadastro.
- Tabelas de gerenciamento.
- Campos de pesquisa.
- Mensagens de confirmação e validação.
- Ícones da biblioteca Lucide.

---

## Desenvolvedora

**Mirela Santos**

Projeto acadêmico desenvolvido para a disciplina
de Desenvolvimento Full Stack.

2026