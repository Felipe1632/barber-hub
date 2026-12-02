# BarberHub — Catálogo e Agendamento de Serviços

Sistema web completo para exibição, agendamento e gerenciamento de serviços de barbearia. Visitantes podem navegar pelo catálogo, filtrar serviços por categoria, ordenar por preço ou duração e visualizar detalhes completos de cada atendimento. 

Clientes autenticados podem escolher o serviço, o profissional (barbeiro), a data e o horário desejados, além de acompanhar ou cancelar suas reservas. Barbeiros possuem acesso exclusivo à sua própria agenda de atendimentos e ao painel administrativo para cadastrar, editar e excluir serviços e categorias.

**Autor:** Felipe Souza  
**Curso:** Desenvolvimento Web — SENAI Londrina/PR  

---

## Endereços Publicados

- **Front-end (Vercel):** https://barber-hub-green.vercel.app
- **API Back-end (Render):** https://barberhub-api-0tdj.onrender.com
- **Health Check da API:** https://barberhub-api-0tdj.onrender.com/health

---

## Tecnologias Utilizadas

### Front-end
- **Next.js** (App Router)
- **React** (Hooks e gerenciamento de estado)
- **CSS Modules** (estilização componentizada e responsiva)

### Back-end e Banco de Dados
- **Node.js** + **Express** (API REST em JSON)
- **Prisma ORM** + **PostgreSQL** (Neon)
- **JSON Web Token (JWT)** (autenticação e controle de acesso por perfil)
- **bcryptjs** (criptografia de senhas com hash)
- **CORS** (integração segura entre front-end e API)

---

## Funcionalidades e Regras de Negócio

- **Controle de Perfis (`CLIENTE` e `BARBEIRO`):** Todo cadastro público nasce automaticamente como `CLIENTE`. O perfil `BARBEIRO` libera o gerenciamento de serviços, categorias e status dos atendimentos.
- **Agendamento com Múltiplos Barbeiros:** O cliente escolhe qual profissional irá atendê-lo. Dois barbeiros diferentes podem atender no mesmo horário, mas o sistema impede conflitos de horário na agenda de um mesmo profissional (`409 Conflict`).
- **Agenda Individual por Profissional:** Cada barbeiro visualiza e gerencia apenas os agendamentos vinculados ao seu perfil, podendo marcá-los como `CONCLUIDO` ou `CANCELADO`.

---

## Rotas da API

Base URL em produção: `https://barberhub-api-0tdj.onrender.com/api`

### Autenticação e Usuários
| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/cadastro` | Público | Cadastra um novo usuário com perfil `CLIENTE` (`201`, `400`, `409`) |
| `POST` | `/api/auth/login` | Público | Autentica o usuário e retorna o token JWT (`200`, `400`, `401`) |
| `GET` | `/api/auth/me` | Protegida (Bearer) | Retorna os dados do usuário logado (`200`, `401`) |
| `GET` | `/api/usuarios/barbeiros` | Público | Lista os profissionais disponíveis com perfil `BARBEIRO` (`200`) |

### Categorias
| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categorias` | Público | Lista todas as categorias (`200`) |
| `POST` | `/api/categorias` | Barbeiro (Bearer) | Cadastra uma nova categoria (`201`, `400`, `401`, `403`) |
| `PUT` | `/api/categorias/:id` | Barbeiro (Bearer) | Atualiza uma categoria existente (`200`, `400`, `401`, `403`, `404`) |
| `DELETE` | `/api/categorias/:id` | Barbeiro (Bearer) | Exclui uma categoria sem serviços vinculados (`204`, `401`, `403`, `404`, `409`) |

### Serviços
| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/servicos` | Público | Lista os serviços com filtro opcional `?categoria=ID` (`200`) |
| `GET` | `/api/servicos/:id` | Público | Exibe os detalhes de um serviço específico (`200`, `404`) |
| `POST` | `/api/servicos` | Barbeiro (Bearer) | Cadastra um novo serviço (`201`, `400`, `401`, `403`) |
| `PUT` | `/api/servicos/:id` | Barbeiro (Bearer) | Edita um serviço existente (`200`, `400`, `401`, `403`, `404`) |
| `DELETE` | `/api/servicos/:id` | Barbeiro (Bearer) | Exclui um serviço (`204`, `401`, `403`, `404`) |

### Agendamentos
| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/agendamentos` | Protegida (Bearer) | Lista os agendamentos do cliente ou da agenda do barbeiro logado (`200`, `401`) |
| `POST` | `/api/agendamentos` | Protegida (Bearer) | Cria um agendamento validando disponibilidade do barbeiro (`201`, `400`, `401`, `404`, `409`) |
| `PATCH` | `/api/agendamentos/:id/status` | Protegida (Bearer) | Atualiza o status (`CONCLUIDO` pelo barbeiro ou `CANCELADO` pelo cliente/barbeiro) (`200`, `400`, `401`, `403`, `404`) |

---

## Como Rodar Localmente

### 1. Clonar o repositório e instalar as dependências
```bash
git clone https://github.com/felipe1632/barber-hub.git
cd barber-hub
npm install
