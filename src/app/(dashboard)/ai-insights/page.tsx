"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { 
  Brain, 
  BarChart3, 
  TrendingUp, 
  Target, 
  Clock,
  Users,
  CheckCircle,
  AlertCircle,
  Lightbulb,
  RefreshCw,
  Download,
  Filter
} from "lucide-react"

interface AIInsight {
  type: string
  insights: any
  generatedAt: string
  dataPoints: {
    tasksCount: number
    projectsCount: number
    workspacesCount: number
  }
}

export default function AIInsightsPage() {
  const [insights, setInsights] = useState<AIInsight[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("productivity")

  // Mock workspaces - in real app this would come from API
  const workspaces = [
    { id: "all", name: "All Workspaces" },
    { id: "workspace_1", name: "Development Team" },
    { id: "workspace_2", name: "Marketing Team" },
    { id: "workspace_3", name: "Design Team" }
  ]

  const insightTypes = [
    { id: "productivity", name: "Productivity Analysis", icon: Brain },
    { id: "prioritization", name: "Task Prioritization", icon: Target },
    { id: "recommendations", name: "Smart Recommendations", icon: Lightbulb },
    { id: "analytics", name: "Advanced Analytics", icon: BarChart3 }
  ]

  const generateInsights = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch("/api/ai-insights", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          workspaceId: selectedWorkspace === "all" ? undefined : selectedWorkspace,
          userId: "user_123",
          type: selectedType
        })
      })

      if (!response.ok) {
        throw new Error("Failed to generate insights")
      }

      const newInsight = await response.json()
      setInsights(prev => [newInsight, ...prev])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error")
    } finally {
      setLoading(false)
    }
  }

  const getInsightIcon = (type: string) => {
    const insightType = insightTypes.find(t => t.id === type)
    return insightType ? insightType.icon : Brain
  }

  const formatInsightData = (insight: AIInsight) => {
    switch (insight.type) {
      case "productivity":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Productivity Score</span>
                  <span className="font-medium">{insight.insights.productivityScore || 0}%</span>
                </div>
                <Progress value={insight.insights.productivityScore || 0} className="h-2" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Completion Rate</span>
                  <span className="font-medium">{insight.insights.completionRate || 0}%</span>
                </div>
                <Progress value={insight.insights.completionRate || 0} className="h-2" />
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Key Patterns</h4>
              <ul className="space-y-1">
                {insight.insights.patterns?.map((pattern: string, index: number) => (
                  <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    {pattern}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )
      
      case "prioritization":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-medium">AI Prioritization Strategy</h4>
              <p className="text-sm text-muted-foreground">{insight.insights.overallStrategy}</p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Task Priorities</h4>
              <div className="space-y-2">
                {insight.insights.taskPriorities?.map((task: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-2">
                      <Badge variant={task.urgency === "URGENT" ? "destructive" : "default"}>
                        {task.priorityScore}
                      </Badge>
                      <span className="text-sm font-medium">Task {index + 1}</span>
                    </div>
                    <Badge variant="outline">{task.urgency}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      
      case "recommendations":
        return (
          <div className="space-y-4">
            {Object.entries(insight.insights).map(([category, recommendations]: [string, any]) => (
              <div key={category} className="space-y-2">
                <h4 className="font-medium capitalize">{category.replace(/([A-Z])/g, ' $1')}</h4>
                <ul className="space-y-1">
                  {recommendations?.map((rec: string, index: number) => (
                    <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                      <Lightbulb className="h-3 w-3 text-yellow-600" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )
      
      case "analytics":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-medium">Task Distribution</h4>
                <div className="space-y-1">
                  {Object.entries(insight.insights.taskDistribution || {}).map(([status, count]: [string, any]) => (
                    <div key={status} className="flex justify-between text-sm">
                      <span className="capitalize">{status.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Priority Distribution</h4>
                <div className="space-y-1">
                  {Object.entries(insight.insights.priorityDistribution || {}).map(([priority, count]: [string, any]) => (
                    <div key={priority} className="flex justify-between text-sm">
                      <span className="capitalize">{priority.toLowerCase()}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Performance Metrics</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Completion Rate</span>
                    <span className="font-medium">{insight.insights.performance?.completionRate || 0}%</span>
                  </div>
                  <Progress value={insight.insights.performance?.completionRate || 0} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Avg Completion Time</span>
                    <span className="font-medium">{insight.insights.performance?.avgCompletionTime || "N/A"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      
      default:
        return <div className="text-sm text-muted-foreground">No insights available</div>
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Insights</h1>
          <p className="text-muted-foreground">
            Intelligent analysis and recommendations for your workflow
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Select value={selectedWorkspace} onValueChange={setSelectedWorkspace}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {workspaces.map(workspace => (
                <SelectItem key={workspace.id} value={workspace.id}>
                  {workspace.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {insightTypes.map(type => (
                <SelectItem key={type.id} value={type.id}>
                  {type.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button onClick={generateInsights} disabled={loading}>
            {loading ? (
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Brain className="mr-2 h-4 w-4" />
            )}
            Generate Insights
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Insights</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.length}</div>
            <p className="text-xs text-muted-foreground">
              AI-generated analyses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Productivity</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87%</div>
            <p className="text-xs text-muted-foreground">
              +5% from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasks Analyzed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground">
              Across all projects
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Accuracy</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94%</div>
            <p className="text-xs text-muted-foreground">
              Prediction accuracy
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Error generating insights: {error}</AlertDescription>
        </Alert>
      )}

      {/* Insights List */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">Generated Insights</h2>
        
        {insights.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center p-12 space-y-4">
              <Brain className="h-12 w-12 text-muted-foreground" />
              <div className="text-center space-y-2">
                <h3 className="text-lg font-medium">No insights yet</h3>
                <p className="text-muted-foreground">
                  Generate your first AI insights to get started
                </p>
              </div>
              <Button onClick={generateInsights} disabled={loading}>
                {loading ? (
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Brain className="mr-2 h-4 w-4" />
                )}
                Generate Insights
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {insights.map((insight, index) => {
              const IconComponent = getInsightIcon(insight.type)
              const insightType = insightTypes.find(t => t.id === insight.type)
              
              return (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <IconComponent className="h-5 w-5" />
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            {insightType?.name}
                            <Badge variant="outline">{insight.type}</Badge>
                          </CardTitle>
                          <CardDescription>
                            Generated {new Date(insight.generatedAt).toLocaleString()}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">
                          {insight.dataPoints.tasksCount} tasks
                        </Badge>
                        <Button size="sm" variant="outline">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {formatInsightData(insight)}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}