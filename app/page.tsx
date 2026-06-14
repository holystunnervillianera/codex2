"use client"

import { useState } from "react"
import { ChatInterface } from "@/components/chat-interface"
import { AgentPanel } from "@/components/agent-panel"
import { TaskBoard } from "@/components/task-board"
import { ConfigPanel } from "@/components/config-panel"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bot, MessageSquare, ListChecks, Settings } from "lucide-react"

export default function AgentDashboard() {
  const [activeView, setActiveView] = useState("chat")

  return (
    <div className="flex h-screen bg-background">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        <header className="border-b border-border bg-card px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Lucid Agents Command Center</h1>
              <p className="text-sm text-muted-foreground">Manage your AI agents and autonomous tasks</p>
            </div>
          </div>
        </header>

        <Tabs value={activeView} onValueChange={setActiveView} className="flex-1 flex flex-col">
          <TabsList className="mx-6 mt-4 w-fit">
            <TabsTrigger value="chat" className="gap-2">
              <MessageSquare className="h-4 w-4" />
              Chat
            </TabsTrigger>
            <TabsTrigger value="agents" className="gap-2">
              <Bot className="h-4 w-4" />
              Agents
            </TabsTrigger>
            <TabsTrigger value="tasks" className="gap-2">
              <ListChecks className="h-4 w-4" />
              Tasks
            </TabsTrigger>
            <TabsTrigger value="config" className="gap-2">
              <Settings className="h-4 w-4" />
              Config
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-hidden px-6 pb-6">
            <TabsContent value="chat" className="h-full m-0">
              <ChatInterface />
            </TabsContent>
            <TabsContent value="agents" className="h-full m-0">
              <AgentPanel />
            </TabsContent>
            <TabsContent value="tasks" className="h-full m-0">
              <TaskBoard />
            </TabsContent>
            <TabsContent value="config" className="h-full m-0">
              <ConfigPanel />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}
