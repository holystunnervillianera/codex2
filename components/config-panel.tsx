"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Key, FileText, Plus, Trash2 } from "lucide-react"
import { useConfigStore } from "@/lib/store"

export function ConfigPanel() {
  const { apiKeys, addApiKey, removeApiKey, knowledgeBase, addKnowledge } = useConfigStore()
  const [newKeyName, setNewKeyName] = useState("")
  const [newKeyValue, setNewKeyValue] = useState("")
  const [newKnowledge, setNewKnowledge] = useState("")

  const handleAddApiKey = () => {
    if (newKeyName && newKeyValue) {
      addApiKey({ name: newKeyName, value: newKeyValue })
      setNewKeyName("")
      setNewKeyValue("")
    }
  }

  const handleAddKnowledge = () => {
    if (newKnowledge) {
      addKnowledge({
        id: Date.now().toString(),
        content: newKnowledge,
        timestamp: new Date(),
      })
      setNewKnowledge("")
    }
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Configuration</h2>
        <p className="text-sm text-muted-foreground">Manage API keys, knowledge base, and settings</p>
      </div>

      <Tabs defaultValue="api-keys" className="space-y-4">
        <TabsList>
          <TabsTrigger value="api-keys" className="gap-2">
            <Key className="h-4 w-4" />
            API Keys
          </TabsTrigger>
          <TabsTrigger value="knowledge" className="gap-2">
            <FileText className="h-4 w-4" />
            Knowledge Base
          </TabsTrigger>
        </TabsList>

        <TabsContent value="api-keys">
          <Card className="p-6">
            <h3 className="text-lg font-medium mb-4">API Keys</h3>

            <div className="space-y-4 mb-6">
              {apiKeys.map((key) => (
                <div key={key.name} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{key.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{key.value.substring(0, 20)}...</p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => removeApiKey(key.name)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <Label htmlFor="key-name">Key Name</Label>
                <Input
                  id="key-name"
                  placeholder="e.g., OPENAI_API_KEY"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="key-value">Key Value</Label>
                <Input
                  id="key-value"
                  type="password"
                  placeholder="sk-..."
                  value={newKeyValue}
                  onChange={(e) => setNewKeyValue(e.target.value)}
                />
              </div>
              <Button onClick={handleAddApiKey} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add API Key
              </Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="knowledge">
          <Card className="p-6">
            <h3 className="text-lg font-medium mb-4">Knowledge Base</h3>

            <div className="space-y-4 mb-6">
              {knowledgeBase.map((item) => (
                <div key={item.id} className="p-3 border border-border rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">{item.content}</p>
                  <p className="text-xs text-muted-foreground mt-2">Added: {item.timestamp.toLocaleString()}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <Label htmlFor="knowledge">Add Knowledge</Label>
                <Textarea
                  id="knowledge"
                  placeholder="Add important information, guidelines, or context that agents should know..."
                  value={newKnowledge}
                  onChange={(e) => setNewKnowledge(e.target.value)}
                  className="min-h-[120px]"
                />
              </div>
              <Button onClick={handleAddKnowledge} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add to Knowledge Base
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
