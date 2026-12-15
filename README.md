# UniTrilha

> **Seu copiloto de semestre:** organize disciplinas, foco, revisões espaçadas, tarefas e notas em uma única trilha até a aprovação.

Aplicação web full-stack construída com **Python/FastAPI + SQLAlchemy + Alembic + PostgreSQL (Neon)** no backend e **React + TypeScript + Vite + Tailwind CSS v4** no frontend.

---

## Principais funcionalidades

- **Minha Trilha (Dashboard acionável):**
  - Saudação contextual, sequência de dias ativos (*streak*), KPIs de desempenho e gráficos de tempo por disciplina e ritmo semanal.
  - Fila de prioridade **"O que estudar agora?"** cruzando revisões pendentes/atrasadas, provas nos próximos 7 dias e tarefas urgentes — com botão **Focar** em 1 clique.
  - **Heatmap de consistência** dos últimos 90 dias.
- **Foco (Timer Global + Histórico):**
  - Cronômetro persistente (`TimerContext` + `localStorage`) com **Mini Player** fixo ao navegar por outras telas.
  - Registro manual de sessões e histórico agrupado por dia.
- **Revisão Espaçada Automática:**
  - Ao finalizar uma sessão vinculada a um conteúdo (ou concluir um tópico), a próxima revisão é agendada nos intervalos `[1, 3, 7, 15, 30]` dias.
  - Na tela de **Revisões**, a conclusão permite avaliar a dificuldade (*Fácil*, *Médio*, *Difícil*) para recalcular o próximo intervalo automaticamente.
- **Disciplinas & Detalhe da Matéria (`/subjects/:id`):**
  - Seletor de **Semestre Ativo** fixo na sidebar com modal para gerenciar e arquivar períodos.
  - Paleta de cores personalizada aplicada consistentemente em tarefas, avaliações, revisões, calendário e gráficos.
  - Visão unificada da disciplina com conteúdos, tarefas, avaliações, tempo estudado e **importação de tópicos em lote** (a partir de ementa em texto).
- **Atividades & Calculadora de Notas:**
  - Abas integradas de **Tarefas** e **Avaliações** com suporte a data e horário locais.
  - Peso por avaliação e nota mínima de aprovação na matéria, calculando a média parcial ponderada e quanto falta nas avaliações restantes para passar direto.
- **Calendário Responsivo & Exportação:**
  - Grade mensal completa no desktop e mini calendário interativo + lista no mobile.
  - Exportação em **Planilha (`.csv`)**, **Documento (`.pdf` / impressão)** e **Agenda (`.ics`)**.
- **Atalho Global (`Ctrl + K` / `+ Nova Atividade`):**
  - Criação rápida de tarefas ou avaliações de qualquer tela, além de componentes customizados (`Select` com bottom-sheet no mobile, `Modal`, `Toast`, `Skeleton`, `EmptyState`).

---

## Stack tecnológica

### Backend
- **Python 3.14+** / **FastAPI**
- **SQLAlchemy** + **Alembic** (migrations versionadas)
- **PostgreSQL** ([Neon](https://neon.tech))
- **PyJWT** + **bcrypt** (autenticação JWT)

### Frontend
- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** (tokens semânticos da marca UniTrilha)
- **React Router v7**
- **Axios**
- **Recharts** + **Lucide Icons**

---

## Estrutura do projeto

```text
study-platform/
├── backend/
│   ├── alembic/             # Migrations versionadas
│   ├── app/
│   │   ├── api/             # Endpoints FastAPI
│   │   ├── core/            # Config, database pool e segurança JWT
│   │   ├── models/          # Models SQLAlchemy
│   │   ├── schemas/         # Schemas Pydantic
│   │   └── services/        # Regras de negócio (dashboard, reviews, tasks, calendar, etc.)
│   ├── requirements.txt
│   ├── alembic.ini
│   └── seed_data.py
├── frontend/
│   ├── public/              # Favicon SVG UniTrilha
│   ├── src/
│   │   ├── components/      # UI base (Button, Modal, Select, Card, Toast) e módulos por domínio
│   │   ├── contexts/        # AuthProvider, ToastProvider, SemesterProvider, TimerProvider
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/        # Camada de integração HTTP
│   │   ├── types/
│   │   └── utils/
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md
```

---

## Conta de demonstração (Portfólio)

Na tela de login, basta clicar em **"Explorar com a conta demo"** ou usar as credenciais:

- **E-mail:** `portfolio@teste.com`
- **Senha:** `portfolio123`

Para popular ou atualizar os dados demo no banco conectado:

```powershell
cd backend
.\venv\Scripts\python.exe seed_data.py
```

Também é possível popular uma conta recém-criada diretamente pela interface no botão **"Popular dados de demonstração"** (via `POST /api/auth/seed-demo`).

---

## Como rodar localmente

### 1. Backend
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Configure `backend/.env` (baseado em `backend/.env.example`):

```env
DATABASE_URL=postgresql://usuario:senha@host:5432/study_platform?sslmode=require
SECRET_KEY=gere_uma_chave_forte_com_secrets_token_urlsafe
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=43200
```

Aplique as migrations e inicie a API:

```powershell
alembic upgrade head
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Documentação interativa (Swagger): `http://127.0.0.1:8000/docs`

### 2. Frontend
```powershell
cd frontend
npm install
npm run dev
```

Interface disponível em `http://localhost:5173`.

---

## Endpoints principais

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/seed-demo`
- `GET / POST / PATCH /api/semesters`
- `GET / POST / PATCH / DELETE /api/subjects` e `GET /api/subjects/{id}/overview`
- `GET / POST / PATCH / DELETE /api/topics` e `POST /api/topics/bulk`
- `GET / POST / PATCH / DELETE /api/tasks`
- `GET / POST / PATCH / DELETE /api/assessments`
- `GET /api/reviews` e `PATCH /api/reviews/{id}`
- `GET / POST / PATCH / DELETE /api/sessions` (`/start`, `/{id}/finish`, `/manual`)
- `GET /api/calendar/` e `GET /api/calendar/export.ics`
- `GET /api/dashboard/`
- `GET /health` e `GET /health/db`

---

## Deploy gratuito em produção

1. **Banco de Dados:** [Neon](https://neon.tech) (PostgreSQL serverless com branching)
2. **Backend API:** [Render](https://render.com) (Web Service Python)
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check / Keep-alive:** `GET /health/db`
3. **Frontend:** [Vercel](https://vercel.com) (Root Directory: `frontend`, `VITE_API_URL=https://sua-api.onrender.com/api`)
