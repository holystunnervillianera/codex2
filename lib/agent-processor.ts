"use client"

import { useAgentStore, useTaskStore } from "./store"

// This function processes natural language input and creates agents/tasks
export async function processAgentMessage(message: string): Promise<string> {
  const lowerMessage = message.toLowerCase()

  // Extract intent from message
  const isCreatingAgent =
    lowerMessage.includes("create agent") || lowerMessage.includes("new agent") || lowerMessage.includes("build agent")

  const isCreatingTask =
    lowerMessage.includes("task") || lowerMessage.includes("project") || lowerMessage.includes("work on")

  const isDeploying =
    lowerMessage.includes("deploy") || lowerMessage.includes("launch") || lowerMessage.includes("swarm")

  // Agent creation logic
  if (isCreatingAgent) {
    const agentName = extractAgentName(message)
    const agentType = extractAgentType(message)
    const capabilities = extractCapabilities(message)

    const newAgent = {
      id: Date.now().toString(),
      name: agentName,
      type: agentType,
      description: message,
      status: "active" as const,
      capabilities,
      createdAt: new Date(),
    }

    useAgentStore.getState().addAgent(newAgent)

    return `✓ Created ${agentName} (${agentType})\n\nCapabilities: ${capabilities.join(", ")}\n\nThe agent is now active and ready to receive tasks. You can view it in the Agents panel.`
  }

  // Task creation logic
  if (isCreatingTask) {
    const taskTitle = extractTaskTitle(message)
    const priority = extractPriority(message)
    const assignedAgent = findBestAgent(message)

    const newTask = {
      id: Date.now().toString(),
      title: taskTitle,
      description: message,
      status: "in-progress" as const,
      priority,
      assignedAgent,
      progress: 0,
      updates: [`Task created and assigned to ${assignedAgent || "autonomous system"}`],
      createdAt: new Date(),
    }

    useTaskStore.getState().addTask(newTask)

    // Update agent with current task
    if (assignedAgent) {
      const agents = useAgentStore.getState().agents
      const agent = agents.find((a) => a.name === assignedAgent)
      if (agent) {
        useAgentStore.getState().updateAgent(agent.id, { currentTask: taskTitle })
      }
    }

    return `✓ Task created: "${taskTitle}"\n\nPriority: ${priority}\nAssigned to: ${assignedAgent || "Autonomous system"}\n\nThe task is now in progress. You can track it in the Tasks panel.`
  }

  // Deployment logic
  if (isDeploying) {
    const swarmSize = extractSwarmSize(message)
    const objective = extractObjective(message)

    // Create multiple agents for swarm
    const agents = []
    for (let i = 0; i < swarmSize; i++) {
      const agent = {
        id: `${Date.now()}-${i}`,
        name: `Swarm Agent ${i + 1}`,
        type: "Worker Agent",
        description: `Part of swarm: ${objective}`,
        status: "active" as const,
        capabilities: ["autonomous", "collaborative"],
        createdAt: new Date(),
      }
      agents.push(agent)
      useAgentStore.getState().addAgent(agent)
    }

    return `✓ Deployed swarm of ${swarmSize} agents\n\nObjective: ${objective}\n\nAll agents are active and coordinating. You can monitor them in the Agents panel.`
  }

  // Default response with suggestions
  return `I'm ready to help! Here's what I can do:\n\n• Create agents: "Create an agent to research competitors"\n• Assign tasks: "Work on building a landing page"\n• Deploy swarms: "Deploy 5 agents to scrape product data"\n• Manage projects: "Start a new e-commerce project"\n\nWhat would you like to do?`
}

// Helper functions to extract information from natural language
function extractAgentName(message: string): string {
  const patterns = [
    /create (?:an? )?agent (?:to |for |that )?(.+?)(?:\.|$)/i,
    /new agent (?:to |for |that )?(.+?)(?:\.|$)/i,
  ]

  for (const pattern of patterns) {
    const match = message.match(pattern)
    if (match) {
      return match[1].trim().split(" ").slice(0, 3).join(" ") + " Agent"
    }
  }

  return "Custom Agent"
}

function extractAgentType(message: string): string {
  const types = {
    research: "Research Agent",
    content: "Content Agent",
    data: "Data Agent",
    scrape: "Scraping Agent",
    monitor: "Monitoring Agent",
    analyze: "Analysis Agent",
  }

  for (const [key, value] of Object.entries(types)) {
    if (message.toLowerCase().includes(key)) {
      return value
    }
  }

  return "General Purpose Agent"
}

function extractCapabilities(message: string): string[] {
  const capabilities: string[] = []
  const capabilityMap = {
    research: "research",
    scrape: "web-scraping",
    write: "content-creation",
    analyze: "data-analysis",
    monitor: "monitoring",
    api: "api-integration",
  }

  for (const [key, value] of Object.entries(capabilityMap)) {
    if (message.toLowerCase().includes(key)) {
      capabilities.push(value)
    }
  }

  return capabilities.length > 0 ? capabilities : ["autonomous", "adaptive"]
}

function extractTaskTitle(message: string): string {
  const patterns = [/(?:task|work on|create) (.+?)(?:\.|$)/i, /(?:to |for )(.+?)(?:\.|$)/i]

  for (const pattern of patterns) {
    const match = message.match(pattern)
    if (match) {
      return match[1].trim().split(" ").slice(0, 8).join(" ")
    }
  }

  return message.split(" ").slice(0, 8).join(" ")
}

function extractPriority(message: string): "low" | "medium" | "high" {
  if (message.toLowerCase().includes("urgent") || message.toLowerCase().includes("asap")) {
    return "high"
  }
  if (message.toLowerCase().includes("low priority")) {
    return "low"
  }
  return "medium"
}

function findBestAgent(message: string): string | undefined {
  const agents = useAgentStore.getState().agents.filter((a) => a.status === "active")

  if (agents.length === 0) return undefined

  // Simple matching based on keywords
  for (const agent of agents) {
    const agentKeywords = agent.type.toLowerCase().split(" ")
    for (const keyword of agentKeywords) {
      if (message.toLowerCase().includes(keyword)) {
        return agent.name
      }
    }
  }

  // Return first available agent
  return agents[0]?.name
}

function extractSwarmSize(message: string): number {
  const numbers = message.match(/(\d+)/g)
  if (numbers && numbers.length > 0) {
    return Math.min(Number.parseInt(numbers[0]), 10) // Max 10 agents
  }
  return 3 // Default swarm size
}

function extractObjective(message: string): string {
  const patterns = [/deploy .+? (?:to |for )(.+?)(?:\.|$)/i, /swarm .+? (?:to |for )(.+?)(?:\.|$)/i]

  for (const pattern of patterns) {
    const match = message.match(pattern)
    if (match) {
      return match[1].trim()
    }
  }

  return "autonomous operation"
}
