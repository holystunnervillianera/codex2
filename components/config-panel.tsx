"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { FileText, Key, Link, Plus, RotateCcw, Trash2 } from "lucide-react"
import { useAgentStore, useChatStore, useConfigStore, useTaskStore } from "@/lib/store"

export function ConfigPanel() {
  const { apiKeys, addApiKey, removeApiKey, knowledgeBase, addKnowledge, integrations, projects, resetLaunchState } = useConfigStore()
  const { resetAgents } = useAgentStore()
  const { resetTasks } = useTaskStore()
  const { clearMessages } = useChatStore()
  const [newKeyName, setNewKeyName] = useState("")
  const [newKeyValue, setNewKeyValue] = useState("")
  const [newKeyScope, setNewKeyScope] = useState("production")
  const [newKnowledge, setNewKnowledge] = useState("")

  const handleAddApiKey = () => {
    if (newKeyName.trim() && newKeyValue.trim()) {
      addApiKey({ name: newKeyName.trim().toUpperCase(), value: newKeyValue.trim(), scope: newKeyScope.trim() || "production" })
      setNewKeyName("")
      setNewKeyValue("")
      setNewKeyScope("production")
    }
  }

  const handleReset = () => {
    clearMessages()
    resetTasks()
    resetAgents()
    resetLaunchState()
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Secure Settings & Launch Configuration</h2>
          <p className="text-sm text-muted-foreground">Add unlimited operator-owned environment variables, secrets, integrations, files/knowledge, and spawnable project blueprints.</p>
        </div>
        <Button variant="outline" onClick={handleReset} className="gap-2 bg-transparent"><RotateCcw className="h-4 w-4" /> Reset ready state</Button>
      </div>

      <Tabs defaultValue="integrations" className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="integrations" className="gap-2"><Link className="h-4 w-4" /> Integrations</TabsTrigger>
          <TabsTrigger value="api-keys" className="gap-2"><Key className="h-4 w-4" /> Secrets</TabsTrigger>
          <TabsTrigger value="projects" className="gap-2"><Plus className="h-4 w-4" /> Projects</TabsTrigger>
          <TabsTrigger value="knowledge" className="gap-2"><FileText className="h-4 w-4" /> Knowledge</TabsTrigger>
        </TabsList>

        <TabsContent value="integrations" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {integrations.map((integration) => (
            <Card key={integration.id} className="p-4">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div><h3 className="font-medium">{integration.name}</h3><p className="text-xs text-muted-foreground">{integration.category}</p></div>
                <Badge variant={integration.status === "configured" ? "default" : "secondary"}>{integration.status}</Badge>
              </div>
              <p className="mb-3 text-sm text-muted-foreground">{integration.notes}</p>
              <div className="flex flex-wrap gap-1">{integration.envVars.map((env) => <Badge key={env} variant="outline" className="font-mono text-[10px]">{env}</Badge>)}</div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="api-keys"><Card className="p-6"><h3 className="mb-4 text-lg font-medium">Unlimited Environment Variables / Secrets</h3><div className="mb-6 space-y-4">{apiKeys.map((key) => <div key={key.name} className="flex items-center justify-between rounded-lg border border-border p-3"><div><p className="font-mono text-sm font-medium">{key.name}</p><p className="text-xs text-muted-foreground">Scope: {key.scope} · Value: {key.value.slice(0, 4)}••••••••{key.value.slice(-4)}</p></div><Button size="sm" variant="ghost" onClick={() => removeApiKey(key.name)}><Trash2 className="h-4 w-4" /></Button></div>)}</div><div className="grid gap-3 md:grid-cols-3"><div><Label htmlFor="key-name">Variable name</Label><Input id="key-name" placeholder="OPENAI_API_KEY" value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} /></div><div><Label htmlFor="key-value">Secret value</Label><Input id="key-value" type="password" placeholder="paste secret" value={newKeyValue} onChange={(e) => setNewKeyValue(e.target.value)} /></div><div><Label htmlFor="key-scope">Scope</Label><Input id="key-scope" placeholder="production" value={newKeyScope} onChange={(e) => setNewKeyScope(e.target.value)} /></div></div><Button onClick={handleAddApiKey} className="mt-4 w-full"><Plus className="mr-2 h-4 w-4" /> Add / update secret</Button></Card></TabsContent>

        <TabsContent value="projects" className="grid gap-4 lg:grid-cols-2">{projects.map((project) => <Card key={project.id} className="p-4"><div className="mb-2 flex items-start justify-between"><h3 className="font-medium">{project.name}</h3><Badge>{project.status}</Badge></div><p className="mb-2 text-sm text-muted-foreground">{project.description}</p><p className="mb-2 text-xs font-mono text-muted-foreground">{project.repo}</p><p className="mb-3 text-xs text-muted-foreground">{project.runtime} · {project.cadence}</p><div className="flex flex-wrap gap-1">{project.stack.map((item) => <Badge key={item} variant="secondary">{item}</Badge>)}</div></Card>)}</TabsContent>

        <TabsContent value="knowledge"><Card className="p-6"><h3 className="mb-4 text-lg font-medium">Knowledge Base / Uploaded Context Notes</h3><div className="mb-6 space-y-4">{knowledgeBase.map((item) => <div key={item.id} className="rounded-lg border border-border p-3"><p className="whitespace-pre-wrap text-sm">{item.content}</p><p className="mt-2 text-xs text-muted-foreground">Added: {item.timestamp.toLocaleString()}</p></div>)}</div><Label htmlFor="knowledge">Add agent knowledge</Label><Textarea id="knowledge" placeholder="Paste project files, standards, launch rules, or operator preferences..." value={newKnowledge} onChange={(e) => setNewKnowledge(e.target.value)} className="min-h-[120px]" /><Button onClick={() => { if (newKnowledge.trim()) { addKnowledge({ id: Date.now().toString(), content: newKnowledge.trim(), timestamp: new Date() }); setNewKnowledge("") } }} className="mt-3 w-full"><Plus className="mr-2 h-4 w-4" /> Add to knowledge base</Button></Card></TabsContent>
      </Tabs>
    </div>
  )
}
