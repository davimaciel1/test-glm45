# TaskFlow AI - Setup e Desenvolvimento
## 🎯 Visão do Projeto
TaskFlow AI é um SaaS revolucionário de gerenciamento de tarefas que usa IA para:
- Priorizar tarefas automaticamente
- Fornecer insights de produtividade
- Colaboração em tempo real
- Analytics preditivo

## 📋 Setup Inicial
### Passo 1: Clonar e Configurar
```bash
git clone https://github.com/davimaciel1/claude-superplate .
npm install --legacy-peer-deps --force
```

### Passo 2: Configurar Variáveis de Ambiente
Copie .env.example para .env.local e configure:
- DATABASE_URL (Supabase)
- NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
- CLERK_SECRET_KEY

## 🗄️ Schemas do Banco de Dados

### 1. workspaces (lib/db/schema/workspaces.ts)
```typescript
- id: serial primary key
- name: text not null
- description: text
- ownerId: text not null (Clerk userId)
- plan: enum('free', 'pro', 'enterprise') default 'free'
- createdAt: timestamp default now()
- updatedAt: timestamp
```

### 2. projects (lib/db/schema/projects.ts)
```typescript
- id: serial primary key
- workspaceId: integer references workspaces(id)
- name: text not null
- description: text
- color: text default '#3B82F6'
- icon: text default '📁'
- status: enum('active', 'archived') default 'active'
- createdAt: timestamp default now()
```

### 3. tasks (lib/db/schema/tasks.ts)
```typescript
- id: serial primary key
- projectId: integer references projects(id)
- title: text not null
- description: text
- assigneeId: text
- priority: enum('low', 'medium', 'high', 'urgent')
- status: enum('todo', 'in_progress', 'review', 'done')
- dueDate: timestamp
- aiPriorityScore: integer (0-100)
- aiInsights: jsonb
- tags: text[]
- position: integer
- createdAt: timestamp default now()
- completedAt: timestamp
```

## 🎨 Componentes Shadcn UI Necessários
IMPORTANTE: Use APENAS estes componentes, NUNCA HTML direto!

- Card, CardHeader, CardContent, CardFooter
- Button (todas as variants)
- Dialog, Sheet
- Form, Input, Label, Textarea
- Select, Checkbox, Switch
- Table, Tabs
- Badge, Avatar
- Alert, Toast
- Progress, Skeleton
- DropdownMenu, Command
- Calendar, DatePicker

## 📁 Estrutura de Páginas
Dashboard (app/(dashboard)/)
- page.tsx - Overview com cards de métricas
- workspaces/page.tsx - Lista de workspaces
- projects/[workspaceId]/page.tsx - Projetos do workspace
- tasks/[projectId]/page.tsx - Kanban board
- ai-insights/page.tsx - Dashboard AI
- analytics/page.tsx - Analytics detalhado
- settings/workspace/[id]/page.tsx - Configurações

## 🚀 Comandos de Desenvolvimento

### Criar Schemas:
```bash
npm run db:generate
npm run db:push
```

### Rodar Projeto:
```bash
npm run dev
```

## ⚠️ REGRAS CRÍTICAS
- 100% Shadcn UI - NUNCA use <div>, <h1>, <p> diretos
- TypeScript Strict - Todas as interfaces definidas
- Componentes Modulares - Reutilizáveis
- API Routes com Validação - Sempre use Zod
- Tratamento de Erros - Try/catch em todas APIs