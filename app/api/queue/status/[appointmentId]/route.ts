import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { prisma } from "@/lib/prisma"
import { QueueStatusController } from "@/server/controllers/queue/queue-status-controller"
import { getErrorMessage, getErrorStatus } from "@/server/utils/route-error"

export async function GET(_req: NextRequest, context: { params: Promise<{ appointmentId: string }> }) {
  try {
    const { appointmentId } = await context.params
    const data = await new QueueStatusController(prisma).getStatus(appointmentId)
    return NextResponse.json({
      success: true,
      data: {
        ...data,
      },
      error: null,
    })
  } catch (error: unknown) {
    const message = getErrorMessage(error, "Queue status error")
    console.error("Queue status error:", error)
    return NextResponse.json({ success: false, data: null, error: message }, { status: getErrorStatus(error, 500) })
  }
}
