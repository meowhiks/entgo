import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/api-response";

const createTopicSchema = z.object({
  name: z.string().min(2),
  nameKz: z.string().optional(),
  subjectId: z.string(),
  description: z.string().optional(),
  order: z.number().default(0),
});

/**
 * GET /api/admin/topics
 * Get all topics with filters
 */
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get("subjectId");

    const where: Record<string, unknown> = {};
    if (subjectId) where.subjectId = subjectId;

    const topics = await prisma.topic.findMany({
      where,
      include: {
        subject: {
          select: { id: true, name: true, code: true },
        },
        _count: {
          select: { questions: true },
        },
      },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });

    return successResponse({ topics });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "Unauthorized") {
        return unauthorizedResponse("Необходима авторизация");
      }
      if (error.message.startsWith("Forbidden")) {
        return errorResponse("Доступ запрещен", 403);
      }
    }
    console.error("Get topics error:", error);
    return serverErrorResponse("Ошибка получения тем");
  }
}

/**
 * POST /api/admin/topics
 * Create new topic
 */
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    const body = await request.json();
    const validation = createTopicSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message);
    }

    const data = validation.data;

    const topic = await prisma.topic.create({
      data: {
        name: data.name,
        nameKz: data.nameKz,
        subjectId: data.subjectId,
        description: data.description,
        order: data.order,
      },
      include: {
        subject: { select: { name: true } },
      },
    });

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: admin.id,
        action: "create",
        entity: "topic",
        entityId: topic.id,
        details: JSON.stringify({ topicName: data.name }),
      },
    });

    return successResponse({
      topic,
      message: "Тема успешно создана",
    }, 201);
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "Unauthorized") {
        return unauthorizedResponse("Необходима авторизация");
      }
      if (error.message.startsWith("Forbidden")) {
        return errorResponse("Доступ запрещен", 403);
      }
    }
    console.error("Create topic error:", error);
    return serverErrorResponse("Ошибка создания темы");
  }
}
