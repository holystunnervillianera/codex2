"use client"

import { defaultProjects, useAgentStore, useConfigStore, useTaskStore, type Agent, type ProjectBlueprint, type TaskPriority } from "./store"

const nowId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

export async function processAgentMessage(message: string): Promise<string> {
  const lowerMessage = message.toLowerCase()
  const isProject = /\b(project|empire|ecosystem|startup|app|dashboard|launch)\b/i.test(message)
  const isAgent = /\b(create|new|build|spawn|deploy)\b.*\bagent\b/i.test(message)
  const isSwarm = /\b(swarm|workforce|task force|bots)\b/i.test(message)
  const isTask = /\b(task|work on|fix|research|build|ship|implement|verify|test)\b/i.test(message)
  const isConfig = /\b(api key|secret|env|integration|stripe|github|vercel|supabase|railway|email|domain)\b/i.test(message)
  const wantsReset = /\b(reset|ready for launch|deployment ready|clean state)\b/i.test(message)

  if (wantsReset) {
    useTaskStore.getState().resetTasks()
    useAgentStore.getState().resetAgents()
    return "✓ Launch state reset complete. Sovereign hierarchy restored, task board cleared, and the dashboard is ready for sole-operator configuration before deployment. Add real secrets in Settings only when you are ready to activate external integrations."
  }

  if (isConfig) {
    return `✓ Configuration request routed to Accounts + DevInfra management.\n\nOpen Settings to add unlimited environment variables/secrets for OpenAI, Stripe, GitHub, Vercel, Supabase, Railway, SMTP/email exports, domains, and browser automation. Secrets are operator-supplied and masked in the dashboard; production activation still requires deploying with matching server-side environment variables.`
  }

  if (isSwarm) {
    const size = extractSwarmSize(message)
    const objective = extractObjective(message)
    const created: Agent[] = Array.from({ length: size }, (_, i) => ({
      id: nowId(),
      name: `${objective.split(" ").slice(0, 2).join(" ") || "Project"} Worker ${i + 1}`,
      type: "Spawnable Workforce Agent",
      tier: "workforce" as const,
      description: `Autonomous workforce member for: ${objective}`,
      status: "active" as const,
      capabilities: ["autonomous-development", "browser-use", "reporting", "task-execution"],
      privileges: ["scoped-project-work"],
      currentTask: objective,
      createdAt: new Date(),
    }))
    created.forEach((agent) => useAgentStore.getState().addAgent(agent))
    createTask(objective, message, "high", created[0]?.name)
    return `✓ Spawned ${size} workforce agents for “${objective}”.\n\nA visual task box has been created and assigned to ${created[0]?.name}. Digital Kassandra will coordinate status updates and escalation through the task board.`
  }

  if (isAgent) {
    const agentName = extractAgentName(message)
    const agent: Agent = {
      id: nowId(),
      name: agentName,
      type: extractAgentType(message),
      tier: lowerMessage.includes("management") ? "management" : "workforce",
      description: message,
      status: "active",
      capabilities: extractCapabilities(message),
      privileges: ["scoped-project-work", "operator-visible-reporting"],
      createdAt: new Date(),
    }
    useAgentStore.getState().addAgent(agent)
    return `✓ Created ${agent.name} (${agent.type}).\n\nCapabilities: ${agent.capabilities.join(", ")}\nPrivileges: ${agent.privileges.join(", ")}\n\nThe agent is active and available in the Agents panel.`
  }

  if (isProject) {
    const title = extractTaskTitle(message)
    const project: ProjectBlueprint = {
      id: nowId(),
      name: title,
      description: message,
      repo: defaultProjects[0].repo,
      runtime: "Spawnable URL dashboard project",
      cadence: "Operator-configured GitHub/export/deployment automation",
      status: "planning",
      stack: ["Next.js", "GitHub", "Vercel", "Supabase", "Stripe", "Playwright", "Agent workforce"],
    }
    useConfigStore.getState().addProject(project)
    createTask(`Plan and spawn ${title}`, message, extractPriority(message), "Workforce / Project Spawn Builder Agent", project.name)
    return `✓ Project blueprint created: “${title}”.\n\nIt has been added to Settings → Projects and a task box was created for the Workforce / Project Spawn Builder Agent. Next steps: add per-project GitHub, deployment, database, email, phone/domain, API keys, files, and launch rules.`
  }

  if (isTask) {
    const taskTitle = extractTaskTitle(message)
    const assignedAgent = findBestAgent(message)
    const task = createTask(taskTitle, message, extractPriority(message), assignedAgent)
    return `✓ Task created: “${task.title}”.\n\nPriority: ${task.priority}\nAssigned to: ${task.assignedAgent || "Digital Kassandra"}\nProgress: ${task.progress}%\n\nTrack and update it on the Tasks board.`
  }

  return `Digital Kassandra online. I can help you create projects, spawn agents/workforces, add task boxes, plan secure integrations, and prepare launch checklists. Try: “Spawn a 5-agent workforce for a Stripe-enabled SaaS dashboard” or “Create a high priority task to verify all routes.”`
}

function createTask(title: string, description: string, priority: TaskPriority, assignedAgent?: string, project?: string) {
  const task = { id: nowId(), title, description, status: "in-progress" as const, priority, assignedAgent, project, progress: 15, updates: [`Created by natural chat and routed to ${assignedAgent || "Digital Kassandra"}`], createdAt: new Date() }
  useTaskStore.getState().addTask(task)
  if (assignedAgent) {
    const agent = useAgentStore.getState().agents.find((a) => a.name === assignedAgent)
    if (agent) useAgentStore.getState().updateAgent(agent.id, { currentTask: title })
  }
  return task
}

function extractAgentName(message: string) { const match = message.match(/(?:create|new|build|spawn|deploy) (?:an? )?(?:management )?agent (?:called|named|to|for|that)?\s*([^.,]+)/i); return match ? `${match[1].trim().split(" ").slice(0, 4).join(" ")} Agent` : "Custom Workforce Agent" }
function extractAgentType(message: string) { const types = { financial: "Finance Agent", stripe: "Finance Agent", account: "Accounts Agent", secret: "Accounts Agent", brand: "Branding Agent", pr: "PR Agent", develop: "Development Agent", infra: "Infrastructure Agent", puppet: "Browser Automation Agent", research: "Research Agent", content: "Content Agent" }; return Object.entries(types).find(([k]) => message.toLowerCase().includes(k))?.[1] ?? "General Purpose Agent" }
function extractCapabilities(message: string) { const map = { research: "research", scrape: "web-scraping", browser: "browser-use", playwright: "playwright", puppet: "puppeteering", stripe: "stripe", github: "github", deploy: "deployment", api: "api-integration", brand: "branding", finance: "finance", secrets: "secrets" }; const caps = Object.entries(map).filter(([k]) => message.toLowerCase().includes(k)).map(([, v]) => v); return caps.length ? caps : ["autonomous", "adaptive", "operator-reporting"] }
function extractTaskTitle(message: string) { return message.replace(/^(please |can you |create |build |start |spawn |new |task to |work on )+/i, "").trim().split(/[.\n]/)[0].split(" ").slice(0, 10).join(" ") || "Autonomous project task" }
function extractPriority(message: string): TaskPriority { return /urgent|asap|critical|high priority/i.test(message) ? "high" : /low priority|later/i.test(message) ? "low" : "medium" }
function findBestAgent(message: string) { const lower = message.toLowerCase(); return useAgentStore.getState().agents.find((a) => a.status === "active" && [...a.capabilities, a.type, a.name].some((term) => lower.includes(term.toLowerCase().split(" ")[0])))?.name ?? "Digital Kassandra" }
function extractSwarmSize(message: string) { const number = message.match(/(\d+)/)?.[1]; return Math.min(Math.max(Number(number || 4), 1), 50) }
function extractObjective(message: string) { return message.match(/(?:for|to)\s+([^.]*)/i)?.[1]?.trim() || extractTaskTitle(message) }
