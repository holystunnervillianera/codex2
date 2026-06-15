"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bot, Play, Pause, Trash2, Settings } from "lucide-react"
import { useAgentStore } from "@/lib/store"

export function AgentPanel() {
  const { agents, toggleAgentStatus, deleteAgent } = useAgentStore()

  const tierLabel = { operator: "Me", copartner: "Co-partner", management: "Management", ecosystem: "Ecosystem", workforce: "Workforce" } as const

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500"
      case "idle":
        return "bg-yellow-500"
      case "error":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Sovereign Agent Hierarchy</h2>
        <p className="text-sm text-muted-foreground">Me → Digital Kassandra → top-level management → ecosystems → spawnable workforces</p>
      </div>

      {agents.length === 0 ? (
        <Card className="p-8 text-center">
          <Bot className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-medium mb-2">No agents yet</h3>
          <p className="text-muted-foreground">Use the chat interface to create your first agent</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => (
            <Card key={agent.id} className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Bot className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium">{agent.name}</h3>
                    <p className="text-xs text-muted-foreground">{tierLabel[agent.tier]} · {agent.type}</p>
                  </div>
                </div>
                <div className={`w-2 h-2 rounded-full ${getStatusColor(agent.status)}`} />
              </div>

              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{agent.description}</p>

              <div className="flex flex-wrap gap-1 mb-3">
                {[...agent.capabilities, ...agent.privileges].map((cap, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {cap}
                  </Badge>
                ))}
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => toggleAgentStatus(agent.id)}
                >
                  {agent.status === "active" ? (
                    <>
                      <Pause className="h-3 w-3 mr-1" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3 mr-1" />
                      Start
                    </>
                  )}
                </Button>
                <Button size="sm" variant="outline">
                  <Settings className="h-3 w-3" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => deleteAgent(agent.id)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>

              {agent.currentTask && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-1">Current task:</p>
                  <p className="text-xs font-medium">{agent.currentTask}</p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
