"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CheckCircle2, Clock, AlertCircle, Play } from "lucide-react"
import { useTaskStore } from "@/lib/store"

export function TaskBoard() {
  const { tasks } = useTaskStore()

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case "in-progress":
        return <Clock className="h-5 w-5 text-blue-500" />
      case "pending":
        return <Play className="h-5 w-5 text-yellow-500" />
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive"
      case "medium":
        return "default"
      case "low":
        return "secondary"
      default:
        return "outline"
    }
  }

  const tasksByStatus = {
    pending: tasks.filter((t) => t.status === "pending"),
    "in-progress": tasks.filter((t) => t.status === "in-progress"),
    completed: tasks.filter((t) => t.status === "completed"),
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Task Board</h2>
        <p className="text-sm text-muted-foreground">Visual task boxes for autonomous work, project spawning, updates, and operator tracking</p>
      </div>

      {tasks.length === 0 ? (
        <Card className="p-8 text-center">
          <CheckCircle2 className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-medium mb-2">No tasks yet</h3>
          <p className="text-muted-foreground">Create tasks through the chat interface to get started</p>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {Object.entries(tasksByStatus).map(([status, statusTasks]) => (
            <div key={status} className="space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <h3 className="font-medium capitalize">{status.replace("-", " ")}</h3>
                <Badge variant="outline">{statusTasks.length}</Badge>
              </div>

              <div className="space-y-3">
                {statusTasks.map((task) => (
                  <Card key={task.id} className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(task.status)}
                        <h4 className="font-medium text-sm">{task.title}</h4>
                      </div>
                      <Badge variant={getPriorityColor(task.priority)}>{task.priority}</Badge>
                    </div>

                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{task.description}</p>

                    {(task.project || task.assignedAgent) && (
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        {task.project && (
                          <Badge variant="outline" className="text-xs">
                            {task.project}
                          </Badge>
                        )}
                        {task.assignedAgent && (
                          <Badge variant="secondary" className="text-xs">
                            {task.assignedAgent}
                          </Badge>
                        )}
                      </div>
                    )}

                    {task.progress !== undefined && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium">{task.progress}%</span>
                        </div>
                        <Progress value={task.progress} className="h-2" />
                      </div>
                    )}

                    {task.updates && task.updates.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <p className="text-xs text-muted-foreground mb-1">Latest update:</p>
                        <p className="text-xs">{task.updates[task.updates.length - 1]}</p>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
