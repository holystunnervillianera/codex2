"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface Agent {
  id: string
  name: string
  type: string
  description: string
  status: "active" | "idle" | "error"
  capabilities: string[]
  currentTask?: string
  createdAt: Date
}

interface Task {
  id: string
  title: string
  description: string
  status: "pending" | "in-progress" | "completed"
  priority: "low" | "medium" | "high"
  assignedAgent?: string
  progress?: number
  updates?: string[]
  createdAt: Date
}

interface ApiKey {
  name: string
  value: string
}

interface Knowledge {
  id: string
  content: string
  timestamp: Date
}

interface ChatStore {
  messages: Message[]
  addMessage: (message: Message) => void
  clearMessages: () => void
}

interface AgentStore {
  agents: Agent[]
  addAgent: (agent: Agent) => void
  updateAgent: (id: string, updates: Partial<Agent>) => void
  deleteAgent: (id: string) => void
  toggleAgentStatus: (id: string) => void
}

interface TaskStore {
  tasks: Task[]
  addTask: (task: Task) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
}

interface ConfigStore {
  apiKeys: ApiKey[]
  knowledgeBase: Knowledge[]
  addApiKey: (key: ApiKey) => void
  removeApiKey: (name: string) => void
  addKnowledge: (knowledge: Knowledge) => void
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set) => ({
      messages: [],
      addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
      clearMessages: () => set({ messages: [] }),
    }),
    { name: "chat-store" },
  ),
)

export const useAgentStore = create<AgentStore>()(
  persist(
    (set) => ({
      agents: [],
      addAgent: (agent) => set((state) => ({ agents: [...state.agents, agent] })),
      updateAgent: (id, updates) =>
        set((state) => ({
          agents: state.agents.map((a) => (a.id === id ? { ...a, ...updates } : a)),
        })),
      deleteAgent: (id) => set((state) => ({ agents: state.agents.filter((a) => a.id !== id) })),
      toggleAgentStatus: (id) =>
        set((state) => ({
          agents: state.agents.map((a) =>
            a.id === id
              ? { ...a, status: a.status === "active" ? "idle" : ("active" as "active" | "idle" | "error") }
              : a,
          ),
        })),
    }),
    { name: "agent-store" },
  ),
)

export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: [],
      addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),
      deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
    }),
    { name: "task-store" },
  ),
)

export const useConfigStore = create<ConfigStore>()(
  persist(
    (set) => ({
      apiKeys: [],
      knowledgeBase: [],
      addApiKey: (key) => set((state) => ({ apiKeys: [...state.apiKeys, key] })),
      removeApiKey: (name) => set((state) => ({ apiKeys: state.apiKeys.filter((k) => k.name !== name) })),
      addKnowledge: (knowledge) => set((state) => ({ knowledgeBase: [...state.knowledgeBase, knowledge] })),
    }),
    { name: "config-store" },
  ),
)
