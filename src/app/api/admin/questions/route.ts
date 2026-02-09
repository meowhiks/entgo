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

const createQuestionSchema = z.object({
  subjectId: z.string(),
  topicId: z.string().optional(),
  text: z.string().min(5),
  imageUrl: z.string().optional(),
  contextText: z.string().optional(),
  contextGroupId: z.string().optional(),
  readingTextId: z.string().optional(),
  type: z.enum(["single", "multiple", "matching", "context_image", "context_document", "reading"]),
  difficulty: z.number().min(1).max(3).default(1),
  points: z.number().default(1),
  matchPairsCount: z.number().default(2),
  isStreakQuestion: z.boolean().default(false),
  variantNumber: z.number().min(1).max(20).optional(),
  explanation: z.string().optional(),
  options: z.array(
    z.object({
      label: z.string(),
      text: z.string(),
      imageUrl: z.string().optional(),
      isCorrect: z.boolean(),
      matchLabel: z.string().optional(),
      matchWith: z.string().optional(),
      order: z.number().default(0),
    })
  ),
});

/**
 * GET /api/admin/questions
 * Get all questions with filters
 */
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get("subjectId");
    const topicId = searchParams.get("topicId");
    const type = searchParams.get("type");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const search = searchParams.get("search");

    const where: Record<string, unknown> = {};

    if (subjectId) where.subjectId = subjectId;
    if (topicId) where.topicId = topicId;
    if (type) where.type = type;
    if (search) {
      where.text = { contains: search };
    }

    const [questions, total] = await Promise.all([
      prisma.question.findMany({
        where,
        include: {
          options: { orderBy: { order: "asc" } },
          subject: { select: { id: true, name: true, code: true } },
          topic: { select: { id: true, name: true } },
          contextGroup: true,
          readingText: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.question.count({ where }),
    ]);

    return successResponse({
      questions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "Unauthorized") {
        return unauthorizedResponse("Необходима авторизация");
      }
      if (error.message.startsWith("Forbidden")) {
        return errorResponse("Доступ запрещен", 403);
      }
    }
    console.error("Get questions error:", error);
    return serverErrorResponse("Ошибка получения вопросов");
  }
}

/**
 * POST /api/admin/questions
 * Create new question
 */
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    const body = await request.json();
    const validation = createQuestionSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message);
    }

    const data = validation.data;

    // Create question with options
    const question = await prisma.question.create({
      data: {
        subjectId: data.subjectId,
        topicId: data.topicId,
        text: data.text,
        imageUrl: data.imageUrl,
        contextText: data.contextText,
        contextGroupId: data.contextGroupId,
        readingTextId: data.readingTextId,
        type: data.type,
        difficulty: data.difficulty,
        points: data.points,
        matchPairsCount: data.matchPairsCount,
        isStreakQuestion: data.isStreakQuestion,
        variantNumber: data.variantNumber,
        explanation: data.explanation,
        options: {
          create: data.options.map((opt) => ({
            label: opt.label,
            text: opt.text,
            imageUrl: opt.imageUrl,
            isCorrect: opt.isCorrect,
            matchLabel: opt.matchLabel,
            matchWith: opt.matchWith,
            order: opt.order,
          })),
        },
      },
      include: {
        options: true,
        subject: { select: { name: true } },
        topic: { select: { name: true } },
      },
    });

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: admin.id,
        action: "create",
        entity: "question",
        entityId: question.id,
        details: JSON.stringify({ questionText: data.text }),
      },
    });

    return successResponse({
      question,
      message: "Вопрос успешно создан",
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
    console.error("Create question error:", error);
    return serverErrorResponse("Ошибка создания вопроса");
  }
}

/**
 * DELETE /api/admin/questions
 * Delete question by ID
 */
export async function DELETE(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    const { searchParams } = new URL(request.url);
    const questionId = searchParams.get("id");

    if (!questionId) {
      return errorResponse("ID вопроса обязателен");
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      select: { id: true, text: true },
    });

    if (!question) {
      return errorResponse("Вопрос не найден");
    }

    // Delete question (options will be cascade deleted)
    await prisma.question.delete({
      where: { id: questionId },
    });

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: admin.id,
        action: "delete",
        entity: "question",
        entityId: questionId,
        details: JSON.stringify({ questionText: question.text }),
      },
    });

    return successResponse({
      message: "Вопрос успешно удален",
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "Unauthorized") {
        return unauthorizedResponse("Необходима авторизация");
      }
      if (error.message.startsWith("Forbidden")) {
        return errorResponse("Доступ запрещен", 403);
      }
    }
    console.error("Delete question error:", error);
    return serverErrorResponse("Ошибка удаления вопроса");
  }
}
