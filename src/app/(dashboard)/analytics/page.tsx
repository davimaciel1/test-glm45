"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Clock, 
  CheckCircle,
  Target,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  PieChart,
  Activity,
  Zap
} from "lucide-react"

interface AnalyticsData {
  overview: {
    totalTasks: number
    completedTasks: number
    completionRate: number
    avgCompletionTime: string
    productivityScore: number
    activeProjects: number
    teamMembers: number
  }
  taskDistribution: {
    todo: number
    inProgress: number
    review: number
    done: number
  }
  priorityDistribution: {
    low: number
    medium: number
    high: number
    urgent: number
  }
  projectProgress: Array<{
    projectId: string
    projectName: string
    progress: number
    taskCount: number
  }>
  timeline: {
    overdue: number
    dueToday: number
    dueThisWeek: number
    dueNextWeek: number
    dueThisMonth: number
  }
  teamPerformance: Array<{
    userId: string
    userName: string
    completedTasks: number
    avgCompletionTime: string
    productivityScore: number
  }>
  weeklyTrends: Array<{
    week: string
    completed: number
    created: number
    productivity: number
  }>
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState<string>("30d")
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>("all")

  // Mock workspaces - in real app this would come from API
  const workspaces = [
    { id: "all", name: "All Workspaces" },
    { id: "workspace_1", name: "Development Team" },
    { id: "workspace_2", name: "Marketing Team" },
    { id: "workspace_3", name: "Design Team" }
  ]

  useEffect(() => {
    fetchAnalytics()
  }, [timeRange, selectedWorkspace])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      setError(null)

      // Simulate API call - in real app this would fetch from your analytics API
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock analytics data
      const mockAnalytics: AnalyticsData = {
        overview: {
          totalTasks: 156,
          completedTasks: 124,
          completionRate: 79.5,
          avgCompletionTime: "3.2 days",
          productivityScore: 87,
          activeProjects: 8,
          teamMembers: 12
        },
        taskDistribution: {
          todo: 32,
          inProgress: 28,
          review: 16,
          done: 80
        },
        priorityDistribution: {
          low: 45,
          medium: 67,
          high: 32,
          urgent: 12
        },
        projectProgress: [
          { projectId: "1", projectName: "Website Redesign", progress: 85, taskCount: 24 },
          { projectId: "2", projectName: "Mobile App", progress: 62, taskCount: 18 },
          { projectId: "3", projectName: "API Development", progress: 94, taskCount: 15 },
          { projectId: "4", projectName: "Marketing Campaign", progress: 45, taskCount: 12 },
          { projectId: "5", projectName: "UI/UX Design", progress: 78, taskCount: 20 }
        ],
        timeline: {
          overdue: 8,
          dueToday: 5,
          dueThisWeek: 23,
          dueNextWeek: 18,
          dueThisMonth: 67
        },
        teamPerformance: [
          { userId: "1", userName: "John Doe", completedTasks: 28, avgCompletionTime: "2.8 days", productivityScore: 92 },
          { userId: "2", userName: "Jane Smith", completedTasks: 24, avgCompletionTime: "3.1 days", productivityScore: 88 },
          { userId: "3", userName: "Mike Johnson", completedTasks: 19, avgCompletionTime: "4.2 days", productivityScore: 76 },
          { userId: "4", userName: "Sarah Wilson", completedTasks: 22, avgCompletionTime: "2.5 days", productivityScore: 94 },
          { userId: "5", userName: "Tom Brown", completedTasks: 16, avgCompletionTime: "3.8 days", productivityScore: 71 }
        ],
        weeklyTrends: [
          { week: "Week 1", completed: 18, created: 22, productivity: 82 },
          { week: "Week 2", completed: 24, created: 20, productivity: 85 },
          { week: "Week 3", completed: 31, created: 25, productivity: 89 },
          { week: "Week 4", completed: 28, created: 23, productivity: 87 }
        ]
      }

      setAnalytics(mockAnalytics)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
            <p className="text-muted-foreground">Detailed analytics and performance metrics</p>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-4 w-32 mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert>
          <AlertDescription>Error loading analytics: {error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  if (!analytics) {
    return (
      <div className="p-6">
        <Alert>
          <AlertDescription>No analytics data available</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">
            Detailed analytics and performance metrics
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
          
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          
          <Button onClick={fetchAnalytics}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.overview.totalTasks}</div>
            <p className="text-xs text-muted-foreground">
              {analytics.overview.completedTasks} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.overview.completionRate}%</div>
            <p className="text-xs text-muted-foreground">
              Avg. time: {analytics.overview.avgCompletionTime}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Productivity</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.overview.productivityScore}%</div>
            <p className="text-xs text-muted-foreground">
              Team efficiency
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.overview.activeProjects}</div>
            <p className="text-xs text-muted-foreground">
              {analytics.overview.teamMembers} team members
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Task Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  Task Distribution
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">To Do</span>
                    <span className="text-sm text-muted-foreground">{analytics.taskDistribution.todo}</span>
                  </div>
                  <Progress value={(analytics.taskDistribution.todo / analytics.overview.totalTasks) * 100} className="h-2" />
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">In Progress</span>
                    <span className="text-sm text-muted-foreground">{analytics.taskDistribution.inProgress}</span>
                  </div>
                  <Progress value={(analytics.taskDistribution.inProgress / analytics.overview.totalTasks) * 100} className="h-2" />
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Review</span>
                    <span className="text-sm text-muted-foreground">{analytics.taskDistribution.review}</span>
                  </div>
                  <Progress value={(analytics.taskDistribution.review / analytics.overview.totalTasks) * 100} className="h-2" />
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Done</span>
                    <span className="text-sm text-muted-foreground">{analytics.taskDistribution.done}</span>
                  </div>
                  <Progress value={(analytics.taskDistribution.done / analytics.overview.totalTasks) * 100} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Priority Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Priority Distribution
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Low</span>
                    <span className="text-sm text-muted-foreground">{analytics.priorityDistribution.low}</span>
                  </div>
                  <Progress value={(analytics.priorityDistribution.low / analytics.overview.totalTasks) * 100} className="h-2" />
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Medium</span>
                    <span className="text-sm text-muted-foreground">{analytics.priorityDistribution.medium}</span>
                  </div>
                  <Progress value={(analytics.priorityDistribution.medium / analytics.overview.totalTasks) * 100} className="h-2" />
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">High</span>
                    <span className="text-sm text-muted-foreground">{analytics.priorityDistribution.high}</span>
                  </div>
                  <Progress value={(analytics.priorityDistribution.high / analytics.overview.totalTasks) * 100} className="h-2" />
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Urgent</span>
                    <span className="text-sm text-muted-foreground">{analytics.priorityDistribution.urgent}</span>
                  </div>
                  <Progress value={(analytics.priorityDistribution.urgent / analytics.overview.totalTasks) * 100} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Timeline Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Timeline Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{analytics.timeline.overdue}</div>
                  <p className="text-sm text-muted-foreground">Overdue</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">{analytics.timeline.dueToday}</div>
                  <p className="text-sm text-muted-foreground">Due Today</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">{analytics.timeline.dueThisWeek}</div>
                  <p className="text-sm text-muted-foreground">This Week</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{analytics.timeline.dueNextWeek}</div>
                  <p className="text-sm text-muted-foreground">Next Week</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{analytics.timeline.dueThisMonth}</div>
                  <p className="text-sm text-muted-foreground">This Month</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Task Status Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(analytics.taskDistribution).map(([status, count]) => (
                    <div key={status} className="flex items-center justify-between">
                      <span className="capitalize font-medium">{status.replace(/([A-Z])/g, ' $1')}</span>
                      <div className="flex items-center gap-2">
                        <Progress 
                          value={(count / analytics.overview.totalTasks) * 100} 
                          className="h-2 w-20" 
                        />
                        <span className="text-sm text-muted-foreground w-8">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Priority Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(analytics.priorityDistribution).map(([priority, count]) => (
                    <div key={priority} className="flex items-center justify-between">
                      <span className="capitalize font-medium">{priority.toLowerCase()}</span>
                      <div className="flex items-center gap-2">
                        <Progress 
                          value={(count / analytics.overview.totalTasks) * 100} 
                          className="h-2 w-20" 
                        />
                        <span className="text-sm text-muted-foreground w-8">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="projects" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Project Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.projectProgress.map((project) => (
                  <div key={project.projectId} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{project.projectName}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">{project.taskCount} tasks</span>
                        <span className="text-sm font-medium">{project.progress}%</span>
                      </div>
                    </div>
                    <Progress value={project.progress} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Team Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.teamPerformance.map((member) => (
                  <div key={member.userId} className="flex items-center justify-between p-4 border rounded">
                    <div className="space-y-1">
                      <h4 className="font-medium">{member.userName}</h4>
                      <p className="text-sm text-muted-foreground">
                        {member.completedTasks} tasks completed
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-sm font-medium">{member.productivityScore}%</div>
                      <p className="text-sm text-muted-foreground">{member.avgCompletionTime} avg</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.weeklyTrends.map((week) => (
                  <div key={week.week} className="grid grid-cols-3 gap-4 p-4 border rounded">
                    <div className="text-center">
                      <div className="text-lg font-bold">{week.week}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm text-muted-foreground">Completed</div>
                      <div className="text-lg font-bold text-green-600">{week.completed}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm text-muted-foreground">Productivity</div>
                      <div className="text-lg font-bold text-blue-600">{week.productivity}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}