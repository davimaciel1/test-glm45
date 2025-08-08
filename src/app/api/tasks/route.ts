import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"

// Zod schema for task validation
const createTaskSchema = z.object({
  title: z.string().min(1, "Task title is required").max(200),
  description: z.string().optional(),
  projectId: z.string().min(1, "Project ID is required"),
  assigneeId: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional().default("MEDIUM"),
  status: z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE"]).optional().default("TODO"),
  dueDate: z.string().optional(),
  tags: z.array(z.string()).optional().default([]),
  position: z.number().min(0).optional().default(0),
})

const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  assigneeId: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE"]).optional(),
  dueDate: z.string().optional(),
  tags: z.array(z.string()).optional(),
  position: z.number().min(0).optional(),
  aiPriorityScore: z.number().min(0).max(100).optional(),
  aiInsights: z.any().optional(),
})

// GET /api/tasks - Get all tasks
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get("projectId")
    const assigneeId = searchParams.get("assigneeId")
    const status = searchParams.get("status")
    const priority = searchParams.get("priority")

    const whereClause: any = {}
    
    if (projectId) whereClause.projectId = projectId
    if (assigneeId) whereClause.assigneeId = assigneeId
    if (status) whereClause.status = status
    if (priority) whereClause.priority = priority

    const tasks = await db.task.findMany({
      where: whereClause,
      include: {
        project: {
          include: {
            workspace: true
          }
        }
      },
      orderBy: [
        { position: "asc" },
        { createdAt: "desc" }
      ]
    })

    return NextResponse.json(tasks)
  } catch (error) {
    console.error("Error fetching tasks:", error)
    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    )
  }
}

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createTaskSchema.parse(body)

    // Verify project exists
    const project = await db.project.findUnique({
      where: { id: validatedData.projectId }
    })

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      )
    }

    // Convert dueDate string to Date if provided
    const taskData = {
      ...validatedData,
      dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
      tags: validatedData.tags || [],
    }

    const task = await db.task.create({
      data: taskData,
      include: {
        project: {
          include: {
            workspace: true
          }
        }
      }
    })

    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Error creating task:", error)
    return NextResponse.json(
      { error: "Failed to create task" },
      { status: 500 }
    )
  }
}

// PUT /api/tasks - Update multiple tasks (for bulk operations)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { tasks } = z.object({
      tasks: z.array(z.object({
        id: z.string(),
        ...updateTaskSchema.shape
      }))
    }).parse(body)

    const updatedTasks = await Promise.all(
      tasks.map(async (taskData) => {
        const { id, ...updateData } = taskData
        
        return await db.task.update({
          where: { id },
          data: {
            ...updateData,
            dueDate: updateData.dueDate ? new Date(updateData.dueDate) : undefined,
            completedAt: updateData.status === "DONE" ? new Date() : null,
          },
          include: {
            project: {
              include: {
                workspace: true
              }
            }
          }
        })
      })
    )

    return NextResponse.json(updatedTasks)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Error updating tasks:", error)
    return NextResponse.json(
      { error: "Failed to update tasks" },
      { status: 500 }
    )
  }
}