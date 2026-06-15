"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

export type AgentStatus = "active" | "idle" | "error"
export type TaskStatus = "pending" | "in-progress" | "completed"
export type TaskPriority = "low" | "medium" | "high"
export type AgentTier = "operator" | "copartner" | "management" | "ecosystem" | "workforce"

export interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export interface Agent {
  id: string
  name: string
  type: string
  tier: AgentTier
  description: string
  status: AgentStatus
  capabilities: string[]
  privileges: string[]
  currentTask?: string
  createdAt: Date
}

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assignedAgent?: string
  progress?: number
  updates?: string[]
  project?: string
  createdAt: Date
}

export interface ApiKey {
  name: string
  value: string
  scope: string
}

export interface Integration {
  id: string
  name: string
  category: string
  status: "configured" | "needs-secret" | "disabled"
  envVars: string[]
  notes: string
}

export interface Knowledge {
  id: string
  content: string
  timestamp: Date
}

export interface ProjectBlueprint {
  id: string
  name: string
  description: string
  repo: string
  runtime: string
  cadence: string
  status: "ready" | "planning" | "active"
  stack: string[]
}

export const sovereignAgents: Agent[] = [
  {
    id: "operator-kassandra-human",
    name: "Kassandra Human",
    type: "Sole Operator",
    tier: "operator",
    description: "Final human owner and only production authority for deployments, keys, accounts, spend, and public launch decisions.",
    status: "active",
    capabilities: ["approval", "vision", "launch-control"],
    privileges: ["root-owner", "deployment-approval", "secret-ownership"],
    createdAt: new Date("2026-06-14T00:00:00Z"),
  },
  {
    id: "digital-kassandra",
    name: "Digital Kassandra",
    type: "CEO/COO Co-Partner Agent",
    tier: "copartner",
    description: "Primary human-in-the-loop management agent for natural chat, daily operations, project direction, and continuous development reporting.",
    status: "active",
    capabilities: ["natural-chat", "ops-command", "project-triage", "agent-routing", "executive-reporting"],
    privileges: ["top-level-orchestration", "task-assignment", "status-reporting"],
    currentTask: "Awaiting sole-operator launch instructions",
    createdAt: new Date("2026-06-14T00:01:00Z"),
  },
  {
    id: "financial-agent",
    name: "Financial Agent",
    type: "Finance & Stripe Management",
    tier: "management",
    description: "Handles Stripe readiness, billing workflows, financial reporting checklists, invoicing prompts, and spend governance.",
    status: "active",
    capabilities: ["stripe", "billing", "budgeting", "financial-reporting"],
    privileges: ["finance-workflows", "readiness-audits"],
    createdAt: new Date("2026-06-14T00:02:00Z"),
  },
  {
    id: "accounts-agent",
    name: "Accounts Agent",
    type: "Accounts, Logins & Secrets",
    tier: "management",
    description: "Tracks required credentials, environment variables, account setup, secret rotation reminders, and access boundaries.",
    status: "active",
    capabilities: ["secrets-registry", "account-checklists", "env-configuration", "access-review"],
    privileges: ["secret-inventory", "configuration-management"],
    createdAt: new Date("2026-06-14T00:03:00Z"),
  },
  {
    id: "brand-agent",
    name: "PR, Branding & Identity Agent",
    type: "Brand Standards Enforcement",
    tier: "management",
    description: "Maintains messaging, public identity, launch copy, consistency checks, and publicity planning.",
    status: "active",
    capabilities: ["branding", "publicity", "copy-review", "standards"],
    privileges: ["brand-review", "launch-comms"],
    createdAt: new Date("2026-06-14T00:04:00Z"),
  },
  {
    id: "devops-agent",
    name: "Development, Infrastructure & Puppeteering Ops Agent",
    type: "DevInfra Browser Automation",
    tier: "management",
    description: "Plans GitHub/Vercel/Supabase/Railway/domain setup, browser-use playbooks, Playwright checks, container readiness, and deployment gates.",
    status: "active",
    capabilities: ["github", "vercel", "supabase", "railway", "playwright", "browser-use", "containers", "ci-cd"],
    privileges: ["infrastructure-planning", "deployment-readiness"],
    createdAt: new Date("2026-06-14T00:05:00Z"),
  },
  {
    id: "workforce-builder",
    name: "Workforce / Project Spawn Builder Agent",
    type: "Project Starter Orchestrator",
    tier: "ecosystem",
    description: "Turns natural chat project briefs into visual task boxes, starter blueprints, agents, resources, integrations, and launch checklists.",
    status: "active",
    capabilities: ["project-spawning", "template-upgrades", "agent-building", "task-force-design"],
    privileges: ["ecosystem-bootstrap", "workforce-design"],
    createdAt: new Date("2026-06-14T00:06:00Z"),
  },
  {
    id: "empire-manager",
    name: "Empires / Ecosystems Management Agent",
    type: "Portfolio Management",
    tier: "ecosystem",
    description: "Coordinates ecosystems, empires, enterprise workstreams, cross-project priorities, and operational dashboards.",
    status: "active",
    capabilities: ["portfolio", "ecosystem-tracking", "dependencies", "roadmaps"],
    privileges: ["portfolio-routing", "cross-project-review"],
    createdAt: new Date("2026-06-14T00:07:00Z"),
  },
  {
    id: "maintenance-agent",
    name: "Issues, Resolution & Maintenance Agent",
    type: "Reliability Management",
    tier: "ecosystem",
    description: "Tracks bugs, route checks, health reports, unresolved risks, maintenance windows, and remediation tasks.",
    status: "active",
    capabilities: ["issue-triage", "maintenance", "qa", "risk-register"],
    privileges: ["quality-gates", "incident-routing"],
    createdAt: new Date("2026-06-14T00:08:00Z"),
  },
]

export const defaultIntegrations: Integration[] = [
  { id: "openai", name: "OpenAI", category: "AI", status: "needs-secret", envVars: ["OPENAI_API_KEY"], notes: "Used for production model calls when configured by the sole operator." },
  { id: "anthropic", name: "Anthropic", category: "AI", status: "needs-secret", envVars: ["ANTHROPIC_API_KEY"], notes: "Optional model provider slot." },
  { id: "stripe", name: "Stripe", category: "Finance", status: "needs-secret", envVars: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"], notes: "Financial agent readiness and billing workflow integration." },
  { id: "github", name: "GitHub", category: "Source Control", status: "needs-secret", envVars: ["GITHUB_TOKEN", "GITHUB_OWNER", "GITHUB_REPO"], notes: "Repository pushes, issue sync, and project logging." },
  { id: "vercel", name: "Vercel", category: "Deployment", status: "needs-secret", envVars: ["VERCEL_TOKEN", "VERCEL_ORG_ID", "VERCEL_PROJECT_ID"], notes: "URL dashboard deployment target." },
  { id: "supabase", name: "Supabase", category: "Database/Auth", status: "needs-secret", envVars: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"], notes: "Production persistence and auth adapter slot." },
  { id: "railway", name: "Railway", category: "Infrastructure", status: "needs-secret", envVars: ["RAILWAY_TOKEN", "RAILWAY_PROJECT_ID"], notes: "Worker, VM, and service deployment adapter slot." },
  { id: "email", name: "Email Export", category: "Notifications", status: "needs-secret", envVars: ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASSWORD", "EXPORT_EMAIL_TO"], notes: "Project zip/export notification slot." },
  { id: "browser", name: "Playwright / Browser Use", category: "Automation", status: "configured", envVars: ["BROWSER_HEADLESS", "PLAYWRIGHT_BROWSERS_PATH"], notes: "Browser automation and route verification readiness." },
]

export const defaultProjects: ProjectBlueprint[] = [
  {
    id: "lucid-agents-url-dashboard",
    name: "Lucid Agents URL Command Center",
    description: "Production-facing solo-operator dashboard customised for natural chat, task boxes, agent hierarchy, integrations, and secure deployment readiness.",
    repo: "https://github.com/holystunner/lucid-agents.git",
    runtime: "Next.js URL dashboard",
    cadence: "Operator-approved continuous development; export/push automation requires configured secrets.",
    status: "ready",
    stack: ["Next.js", "Zustand", "Tailwind", "Playwright-ready", "Stripe-ready"],
  },
  {
    id: "sovereign-agent-workspace",
    name: "Sovereign Agent Workspace Starter",
    description: "Template-inspired spawnable project starter for containerised projects, per-project integrations, workforce setup, exports, and autonomous browser-use plans.",
    repo: "https://github.com/godsentaigod/Template-.git",
    runtime: "Spawnable project blueprint",
    cadence: "Every project receives repo/account/domain/secrets checklists before activation.",
    status: "planning",
    stack: ["GitHub", "Vercel", "Supabase", "Railway", "Email", "Domain", "Agent workforce"],
  },
]

interface ChatStore { messages: Message[]; addMessage: (message: Message) => void; clearMessages: () => void }
interface AgentStore { agents: Agent[]; addAgent: (agent: Agent) => void; updateAgent: (id: string, updates: Partial<Agent>) => void; deleteAgent: (id: string) => void; toggleAgentStatus: (id: string) => void; resetAgents: () => void }
interface TaskStore { tasks: Task[]; addTask: (task: Task) => void; updateTask: (id: string, updates: Partial<Task>) => void; deleteTask: (id: string) => void; resetTasks: () => void }
interface ConfigStore { apiKeys: ApiKey[]; integrations: Integration[]; knowledgeBase: Knowledge[]; projects: ProjectBlueprint[]; addApiKey: (key: ApiKey) => void; removeApiKey: (name: string) => void; addKnowledge: (knowledge: Knowledge) => void; addProject: (project: ProjectBlueprint) => void; updateIntegration: (id: string, updates: Partial<Integration>) => void; resetLaunchState: () => void }

const dateReviver = (_key: string, value: unknown) => (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value) ? new Date(value) : value)

export const useChatStore = create<ChatStore>()(persist((set) => ({ messages: [], addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })), clearMessages: () => set({ messages: [] }) }), { name: "chat-store" }))
export const useAgentStore = create<AgentStore>()(persist((set) => ({ agents: sovereignAgents, addAgent: (agent) => set((state) => ({ agents: [...state.agents, agent] })), updateAgent: (id, updates) => set((state) => ({ agents: state.agents.map((a) => (a.id === id ? { ...a, ...updates } : a)) })), deleteAgent: (id) => set((state) => ({ agents: state.agents.filter((a) => a.id !== id) })), toggleAgentStatus: (id) => set((state) => ({ agents: state.agents.map((a) => (a.id === id ? { ...a, status: a.status === "active" ? "idle" : "active" } : a)) })), resetAgents: () => set({ agents: sovereignAgents }) }), { name: "agent-store" }))
export const useTaskStore = create<TaskStore>()(persist((set) => ({ tasks: [], addTask: (task) => set((state) => ({ tasks: [task, ...state.tasks] })), updateTask: (id, updates) => set((state) => ({ tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)) })), deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })), resetTasks: () => set({ tasks: [] }) }), { name: "task-store" }))
export const useConfigStore = create<ConfigStore>()(persist((set) => ({ apiKeys: [], integrations: defaultIntegrations, knowledgeBase: [{ id: "attached-spec", content: "Sovereign solo-operator dashboard spec loaded from text-attachment.txt: no unintended third-party leakage, natural chat, autonomous project/task visualisation, spawnable workforces, configured-only integrations, exports/pushes by operator-provided secrets.", timestamp: new Date("2026-06-14T00:09:00Z") }], projects: defaultProjects, addApiKey: (key) => set((state) => ({ apiKeys: [...state.apiKeys.filter((k) => k.name !== key.name), key], integrations: state.integrations.map((integration) => integration.envVars.includes(key.name) ? { ...integration, status: "configured" } : integration) })), removeApiKey: (name) => set((state) => ({ apiKeys: state.apiKeys.filter((k) => k.name !== name) })), addKnowledge: (knowledge) => set((state) => ({ knowledgeBase: [knowledge, ...state.knowledgeBase] })), addProject: (project) => set((state) => ({ projects: [project, ...state.projects] })), updateIntegration: (id, updates) => set((state) => ({ integrations: state.integrations.map((integration) => (integration.id === id ? { ...integration, ...updates } : integration)) })), resetLaunchState: () => set({ apiKeys: [], integrations: defaultIntegrations, knowledgeBase: [], projects: defaultProjects }) }), { name: "config-store", storage: createJSONStorage(() => localStorage, { reviver: dateReviver }) }))
