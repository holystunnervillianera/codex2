"use client"

import { useState } from "react"
import { ChatInterface } from "@/components/chat-interface"
import { AgentPanel } from "@/components/agent-panel"
import { TaskBoard } from "@/components/task-board"
import { ConfigPanel } from "@/components/config-panel"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Bot, Crown, ListChecks, MessageSquare, Settings, ShieldCheck, Sparkles } from "lucide-react"

export default function AgentDashboard() {
  const [activeView, setActiveView] = useState("chat")

  return (
    <div className="flex min-h-screen bg-background">
      <div className="flex flex-1 flex-col">
        <header className="border-b border-border bg-card px-6 py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge className="gap-1"><Crown className="h-3 w-3" /> Sole Operator: Kassandra</Badge>
                <Badge variant="secondary" className="gap-1"><ShieldCheck className="h-3 w-3" /> Sovereign / configured integrations only</Badge>
                <Badge variant="outline" className="gap-1"><Sparkles className="h-3 w-3" /> URL dashboard launch-ready shell</Badge>
              </div>
              <h1 className="text-3xl font-bold text-foreground">Lucid Agents Sovereign Command Center</h1>
              <p className="text-sm text-muted-foreground">Natural chat management for Digital Kassandra, management agents, ecosystems, task forces, secrets, and project spawning.</p>
            </div>
          </div>
        </header>

        <Tabs value={activeView} onValueChange={setActiveView} className="flex flex-1 flex-col">
          <TabsList className="mx-6 mt-4 w-fit flex-wrap">
            <TabsTrigger value="chat" className="gap-2"><MessageSquare className="h-4 w-4" /> Chat / Digital Kassandra</TabsTrigger>
            <TabsTrigger value="agents" className="gap-2"><Bot className="h-4 w-4" /> Hierarchy</TabsTrigger>
            <TabsTrigger value="tasks" className="gap-2"><ListChecks className="h-4 w-4" /> Task Boxes</TabsTrigger>
            <TabsTrigger value="config" className="gap-2"><Settings className="h-4 w-4" /> Settings</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-hidden px-6 pb-6 pt-4">
            <TabsContent value="chat" className="m-0 h-full"><ChatInterface /></TabsContent>
            <TabsContent value="agents" className="m-0 h-full"><AgentPanel /></TabsContent>
            <TabsContent value="tasks" className="m-0 h-full"><TaskBoard /></TabsContent>
            <TabsContent value="config" className="m-0 h-full"><ConfigPanel /></TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}
