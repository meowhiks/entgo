import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/api-response";

const updateQuestionSchema = z.object({
  subjectId: z.string().optional(),
  topicId: z.string().optional().nullable(),
  text: z.string().min(5).optional(),
  imageUrl: z.string().optional().nullable(),
  contextText: z.string().optional().nullable(),
  contextGroupId: z.string().optional().nullable(),
  readingTextId: z.string().optional().nullable(),
  type: z.enum(["single", "multiple", "matching", "context_image", "context_document", "reading"]).optional(),
  difficulty: z.number().min(1).max(3).optional(),
  points: z.number().optional(),
  matchPairsCount: z.number().optional(),
  isStreakQuestion: z.boolean().optional(),
  variantNumber: z.number().min(1).max(20).optional().nullable(),
  explanation: z.string().optional().nullable(),
  options: z.array(
    z.object({
      id: z.string().optional(),
      label: z.string(),
      text: z.string(),
      imageUrl: z.string().optional().nullable(),
      isCorrect: z.boolean(),
      matchLabel: z.string().optional().nullable(),
      matchWith: z.string().optional().nullable(),
      order: z.number().default(0),
    })
  ).optional(),
});

/**
 * GET /api/admin/questions/[id]
 * Get single question by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();

    const { id } = await params;

    const question = await prisma.question.findUnique({
      where: { id },
      include: {
        options: { orderBy: { order: "asc" } },
        subject: { select: { id: true, name: true, code: true } },
        topic: { select: { id: true, name: true } },
        contextGroup: true,
        readingText: true,
      },
    });

    if (!question) {
      return notFoundResponse("Вопрос не найден");
    }

    return successResponse({ question });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "Unauthorized") {
        return unauthorizedResponse("Необходима авторизация");
      }
      if (error.message.startsWith("Forbidden")) {
        return errorResponse("Доступ запрещен", 403);
      }
    }
    console.error("Get question error:", error);
    return serverErrorResponse("Ошибка получения вопроса");
  }
}

/**
 * PUT /api/admin/questions/[id]
 * Update question
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();

    const { id } = await params;

    const body = await request.json();
    const validation = updateQuestionSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message);
    }

    const data = validation.data;

    // Check if question exists
    const existingQuestion = await prisma.question.findUnique({
      where: { id },
    });

    if (!existingQuestion) {
      return notFoundResponse("Вопрос не найден");
    }

    // Update question
    const updateData: Record<string, unknown> = {};
    if (data.subjectId) updateData.subjectId = data.subjectId;
    if (data.topicId !== undefined) updateData.topicId = data.topicId;
    if (data.text) updateData.text = data.text;
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.contextText !== undefined) updateData.contextText = data.contextText;
    if (data.contextGroupId !== undefined) updateData.contextGroupId = data.contextGroupId;
    if (data.readingTextId !== undefined) updateData.readingTextId = data.readingTextId;
    if (data.type) updateData.type = data.type;
    if (data.difficulty) updateData.difficulty = data.difficulty;
    if (data.points) updateData.points = data.points;
    if (data.matchPairsCount) updateData.matchPairsCount = data.matchPairsCount;
    if (data.isStreakQuestion !== undefined) updateData.isStreakQuestion = data.isStreakQuestion;
    if (data.variantNumber !== undefined) updateData.variantNumber = data.variantNumber;
    if (data.explanation !== undefined) updateData.explanation = data.explanation;

    const question = await prisma.question.update({
      where: { id },
      data: updateData,
      include: {
        options: { orderBy: { order: "asc" } },
        subject: { select: { name: true } },
        topic: { select: { name: true } },
      },
    });

    // Update options if provided
    if (data.options) {
      // Delete old options
      await prisma.questionOption.deleteMany({
        where: { questionId: id },
      });

      // Create new options
      await prisma.questionOption.createMany({
        data: data.options.map((opt) => ({
          questionId: id,
          label: opt.label,
          text: opt.text,
          imageUrl: opt.imageUrl,
          isCorrect: opt.isCorrect,
          matchLabel: opt.matchLabel,
          matchWith: opt.matchWith,
          order: opt.order,
        })),
      });
    }

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: admin.id,
        action: "update",
        entity: "question",
        entityId: id,
        details: JSON.stringify({ questionText: data.text || existingQuestion.text }),
      },
    });

    return successResponse({
      question,
      message: "Вопрос успешно обновлен",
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
    console.error("Update question error:", error);
    return serverErrorResponse("Ошибка обновления вопроса");
  }
}

/**
 * DELETE /api/admin/questions/[id]
 * Delete question
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();

    const { id } = await params;

    const question = await prisma.question.findUnique({
      where: { id },
      select: { id: true, text: true },
    });

    if (!question) {
      return notFoundResponse("Вопрос не найден");
    }

    await prisma.question.delete({
      where: { id },
    });

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: admin.id,
        action: "delete",
        entity: "question",
        entityId: id,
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
