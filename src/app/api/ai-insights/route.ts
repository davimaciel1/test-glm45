import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"
import ZAI from "z-ai-web-dev-sdk"

// Zod schema for AI insights request
const aiInsightsSchema = z.object({
  workspaceId: z.string().optional(),
  projectId: z.string().optional(),
  userId: z.string().min(1, "User ID is required"),
  type: z.enum(["productivity", "prioritization", "recommendations", "analytics"]).optional(),
})

// Helper function to get user data for AI analysis
async function getUserData(userId: string, workspaceId?: string, projectId?: string) {
  const whereClause: any = {}
  
  if (workspaceId) {
    whereClause.workspaceId = workspaceId
  }
  
  if (projectId) {
    whereClause.projectId = projectId
  }

  const [tasks, projects, workspaces] = await Promise.all([
    db.task.findMany({
      where: {
        ...whereClause,
        assigneeId: userId
      },
      include: {
        project: true
      }
    }),
    db.project.findMany({
      where: workspaceId ? { workspaceId } : {},
      include: {
        workspace: true,
        _count: {
          select: { tasks: true }
        }
      }
    }),
    workspaceId 
      ? [await db.workspace.findUnique({
          where: { id: workspaceId },
          include: {
            projects: {
              include: {
                _count: {
                  select: { tasks: true }
                }
              }
            }
          }
        })]
      : []
  ])

  return { tasks, projects, workspaces: workspaces.filter(Boolean) }
}

// POST /api/ai-insights - Generate AI insights
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { workspaceId, projectId, userId, type = "productivity" } = aiInsightsSchema.parse(body)

    // Get user data
    const userData = await getUserData(userId, workspaceId, projectId)

    // Initialize ZAI SDK
    const zai = await ZAI.create()

    let prompt = ""
    let insights = {}

    switch (type) {
      case "productivity":
        prompt = `Analyze the following task management data and provide productivity insights:

Tasks: ${JSON.stringify(userData.tasks, null, 2)}
Projects: ${JSON.stringify(userData.projects, null, 2)}
Workspaces: ${JSON.stringify(userData.workspaces, null, 2)}

Please provide:
1. Overall productivity score (0-100)
2. Task completion rate
3. Focus time analysis
4. Efficiency metrics
5. Key productivity patterns
6. Areas for improvement

Respond in JSON format with these exact keys:
{
  "productivityScore": number,
  "completionRate": number,
  "focusTime": string,
  "efficiency": number,
  "patterns": string[],
  "improvements": string[]
}`
        break

      case "prioritization":
        prompt = `Analyze these tasks and provide AI-powered prioritization:

Tasks: ${JSON.stringify(userData.tasks, null, 2)}

For each task, provide:
1. AI priority score (0-100)
2. Urgency level
3. Importance assessment
4. Estimated effort
5. Recommended action

Respond in JSON format with this structure:
{
  "taskPriorities": [
    {
      "taskId": string,
      "priorityScore": number,
      "urgency": "LOW" | "MEDIUM" | "HIGH" | "URGENT",
      "importance": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
      "estimatedEffort": string,
      "recommendation": string
    }
  ],
  "overallStrategy": string
}`
        break

      case "recommendations":
        prompt = `Based on this user's task management data, provide personalized recommendations:

Tasks: ${JSON.stringify(userData.tasks, null, 2)}
Projects: ${JSON.stringify(userData.projects, null, 2)}
Workspaces: ${JSON.stringify(userData.workspaces, null, 2)}

Provide recommendations for:
1. Task scheduling optimization
2. Workload balance
3. Time management
4. Project planning
5. Collaboration improvements

Respond in JSON format:
{
  "scheduling": string[],
  "workload": string[],
  "timeManagement": string[],
  "planning": string[],
  "collaboration": string[]
}`
        break

      case "analytics":
        prompt = `Generate comprehensive analytics from this task management data:

Tasks: ${JSON.stringify(userData.tasks, null, 2)}
Projects: ${JSON.stringify(userData.projects, null, 2)}
Workspaces: ${JSON.stringify(userData.workspaces, null, 2)}

Provide analytics for:
1. Task distribution by status
2. Priority distribution
3. Project progress
4. Timeline analysis
5. Performance metrics
6. Predictive insights

Respond in JSON format:
{
  "taskDistribution": {
    "todo": number,
    "inProgress": number,
    "review": number,
    "done": number
  },
  "priorityDistribution": {
    "low": number,
    "medium": number,
    "high": number,
    "urgent": number
  },
  "projectProgress": Array<{projectId: string, progress: number}>,
  "timeline": {
    "overdue": number,
    "dueToday": number,
    "dueThisWeek": number,
    "dueNextWeek": number
  },
  "performance": {
    "completionRate": number,
    "avgCompletionTime": string,
    "productivityTrend": string
  },
  "predictions": {
    "nextWeekCompletion": number,
    "riskFactors": string[],
    "opportunities": string[]
  }
}`
        break
    }

    // Get AI completion
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are an expert productivity and task management AI assistant. Provide detailed, actionable insights based on the data provided."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    })

    const aiResponse = completion.choices[0]?.message?.content

    if (!aiResponse) {
      throw new Error("No response from AI")
    }

    // Parse AI response
    try {
      insights = JSON.parse(aiResponse)
    } catch (parseError) {
      // If JSON parsing fails, return the raw response
      insights = { rawResponse: aiResponse }
    }

    // Update tasks with AI priority scores if this is a prioritization request
    if (type === "prioritization" && insights.taskPriorities) {
      await Promise.all(
        insights.taskPriorities.map(async (priority: any) => {
          await db.task.update({
            where: { id: priority.taskId },
            data: {
              aiPriorityScore: priority.priorityScore,
              aiInsights: {
                urgency: priority.urgency,
                importance: priority.importance,
                estimatedEffort: priority.estimatedEffort,
                recommendation: priority.recommendation
              }
            }
          })
        })
      )
    }

    return NextResponse.json({
      type,
      insights,
      generatedAt: new Date().toISOString(),
      dataPoints: {
        tasksCount: userData.tasks.length,
        projectsCount: userData.projects.length,
        workspacesCount: userData.workspaces.length
      }
    })

  } catch (error) {
    console.error("Error generating AI insights:", error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: "Failed to generate AI insights", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    )
  }
}