import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { db } from "@/lib/db"

// Zod schema for workspace validation
const createWorkspaceSchema = z.object({
  name: z.string().min(1, "Workspace name is required").max(100),
  description: z.string().optional(),
  ownerId: z.string().min(1, "Owner ID is required"),
  plan: z.enum(["FREE", "PRO", "ENTERPRISE"]).optional().default("FREE"),
})

const updateWorkspaceSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  plan: z.enum(["FREE", "PRO", "ENTERPRISE"]).optional(),
})

// GET /api/workspaces - Get all workspaces
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const ownerId = searchParams.get("ownerId")

    if (!ownerId) {
      return NextResponse.json(
        { error: "Owner ID is required" },
        { status: 400 }
      )
    }

    const workspaces = await db.workspace.findMany({
      where: { ownerId },
      include: {
        projects: {
          include: {
            _count: {
              select: { tasks: true }
            }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(workspaces)
  } catch (error) {
    console.error("Error fetching workspaces:", error)
    return NextResponse.json(
      { error: "Failed to fetch workspaces" },
      { status: 500 }
    )
  }
}

// POST /api/workspaces - Create a new workspace
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createWorkspaceSchema.parse(body)

    const workspace = await db.workspace.create({
      data: validatedData,
      include: {
        projects: true
      }
    })

    return NextResponse.json(workspace, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Error creating workspace:", error)
    return NextResponse.json(
      { error: "Failed to create workspace" },
      { status: 500 }
    )
  }
}