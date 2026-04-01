import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { DoctorQueueController } from "@/server/controllers/queue/doctor-queue-controller"
import { getErrorMessage, getErrorStatus } from "@/server/utils/route-error"

export async function GET(_req: NextRequest, context: { params: Promise<{ doctorId: string }> }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const { doctorId } = await context.params

  const me = await prisma.doctor.findUnique({ where: { userId: session.user.id } })
  if (!me || me.id !== doctorId) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
  }

  try {
    const data = await new DoctorQueueController(prisma).getQueueForDoctor(doctorId)
    return NextResponse.json({
      success: true,
      data: {
        currentlyServing: data.currentlyServing,
        queue: data.queue,
        queueLength: data.queueLength,
        avgWaitMinutes: data.avgWaitMinutes,
      },
      error: null,
    })
  } catch (error: unknown) {
    const message = getErrorMessage(error, "Queue GET failed")
    console.error("Queue GET error:", error)
    return NextResponse.json({ success: false, data: null, error: message }, { status: getErrorStatus(error, 500) })
  }
}
