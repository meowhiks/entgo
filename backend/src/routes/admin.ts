import { Router, Request, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { requireAdmin } from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "../lib/api-response";

const router = Router();

// ==================== Admin error handler helper ====================

function handleAdminError(res: Response, error: unknown, defaultMsg: string) {
  if (error instanceof Error) {
    if (error.message === "Unauthorized") {
      return unauthorizedResponse(res, "Необходима авторизация");
    }
    if (error.message.startsWith("Forbidden")) {
      return errorResponse(res, "Доступ запрещен", 403);
    }
  }
  console.error(defaultMsg, error);
  return serverErrorResponse(res, defaultMsg);
}

// ==================== GET /questions ====================

router.get("/questions", async (req: Request, res: Response) => {
  try {
    await requireAdmin(req);

    const subjectId = req.query.subjectId as string | undefined;
    const topicId = req.query.topicId as string | undefined;
    const type = req.query.type as string | undefined;
    const page = parseInt((req.query.page as string) || "1");
    const limit = parseInt((req.query.limit as string) || "50");
    const search = req.query.search as string | undefined;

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

    return successResponse(res, {
      questions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleAdminError(res, error, "Ошибка получения вопросов");
  }
});

// ==================== POST /questions ====================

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

router.post("/questions", async (req: Request, res: Response) => {
  try {
    const admin = await requireAdmin(req);

    const body = req.body;
    const validation = createQuestionSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, validation.error.issues[0].message);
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

    return successResponse(res, {
      question,
      message: "Вопрос успешно создан",
    }, 201);
  } catch (error) {
    return handleAdminError(res, error, "Ошибка создания вопроса");
  }
});

// ==================== DELETE /questions ====================

router.delete("/questions", async (req: Request, res: Response) => {
  try {
    const admin = await requireAdmin(req);

    const questionId = req.query.id as string | undefined;

    if (!questionId) {
      return errorResponse(res, "ID вопроса обязателен");
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      select: { id: true, text: true },
    });

    if (!question) {
      return errorResponse(res, "Вопрос не найден");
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

    return successResponse(res, {
      message: "Вопрос успешно удален",
    });
  } catch (error) {
    return handleAdminError(res, error, "Ошибка удаления вопроса");
  }
});

// ==================== GET /questions/:id ====================

router.get("/questions/:id", async (req: Request, res: Response) => {
  try {
    await requireAdmin(req);

    const { id } = req.params;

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
      return notFoundResponse(res, "Вопрос не найден");
    }

    return successResponse(res, { question });
  } catch (error) {
    return handleAdminError(res, error, "Ошибка получения вопроса");
  }
});

// ==================== PUT /questions/:id ====================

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

router.put("/questions/:id", async (req: Request, res: Response) => {
  try {
    const admin = await requireAdmin(req);

    const { id } = req.params;

    const body = req.body;
    const validation = updateQuestionSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, validation.error.issues[0].message);
    }

    const data = validation.data;

    // Check if question exists
    const existingQuestion = await prisma.question.findUnique({
      where: { id },
    });

    if (!existingQuestion) {
      return notFoundResponse(res, "Вопрос не найден");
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

    return successResponse(res, {
      question,
      message: "Вопрос успешно обновлен",
    });
  } catch (error) {
    return handleAdminError(res, error, "Ошибка обновления вопроса");
  }
});

// ==================== DELETE /questions/:id ====================

router.delete("/questions/:id", async (req: Request, res: Response) => {
  try {
    const admin = await requireAdmin(req);

    const { id } = req.params;

    const question = await prisma.question.findUnique({
      where: { id },
      select: { id: true, text: true },
    });

    if (!question) {
      return notFoundResponse(res, "Вопрос не найден");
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

    return successResponse(res, {
      message: "Вопрос успешно удален",
    });
  } catch (error) {
    return handleAdminError(res, error, "Ошибка удаления вопроса");
  }
});

// ==================== GET /stats ====================

router.get("/stats", async (req: Request, res: Response) => {
  try {
    await requireAdmin(req);

    // Overall stats
    const [
      totalUsers,
      activeUsers,
      vipUsers,
      totalQuestions,
      totalTests,
      completedTests,
      totalRevenue,
      recentPurchases,
    ] = await Promise.all([
      prisma.user.count(),

      prisma.user.count({
        where: {
          testAttempts: {
            some: {
              createdAt: {
                gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
              },
            },
          },
        },
      }),

      prisma.user.count({
        where: {
          isVip: true,
          vipExpiresAt: {
            gte: new Date(),
          },
        },
      }),

      prisma.question.count(),

      prisma.testAttempt.count(),

      prisma.testAttempt.count({
        where: { status: "completed" },
      }),

      prisma.purchase.aggregate({
        where: { status: "completed" },
        _sum: { amount: true },
      }),

      prisma.purchase.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          bundle: {
            select: { name: true },
          },
          vipPackage: {
            select: { name: true },
          },
        },
      }),
    ]);

    // Questions by subject
    const questionsBySubject = await prisma.subject.findMany({
      select: {
        id: true,
        name: true,
        code: true,
        _count: {
          select: { questions: true },
        },
      },
      orderBy: { order: "asc" },
    });

    // User registrations by day (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const userRegistrations = await prisma.user.groupBy({
      by: ["createdAt"],
      where: {
        createdAt: { gte: thirtyDaysAgo },
      },
      _count: true,
    });

    // Revenue by day (last 30 days)
    const revenueByDay = await prisma.purchase.groupBy({
      by: ["createdAt"],
      where: {
        status: "completed",
        createdAt: { gte: thirtyDaysAgo },
      },
      _sum: {
        amount: true,
      },
    });

    // Top users by tests completed
    const topUsers = await prisma.user.findMany({
      take: 10,
      select: {
        id: true,
        name: true,
        email: true,
        isVip: true,
        _count: {
          select: {
            testAttempts: {
              where: { status: "completed" },
            },
          },
        },
      },
      orderBy: {
        testAttempts: {
          _count: "desc",
        },
      },
    });

    return successResponse(res, {
      overview: {
        totalUsers,
        activeUsers,
        vipUsers,
        totalQuestions,
        totalTests,
        completedTests,
        totalRevenue: totalRevenue._sum.amount || 0,
      },
      questionsBySubject: questionsBySubject.map((s) => ({
        subject: s.name,
        code: s.code,
        count: s._count.questions,
      })),
      userRegistrations: userRegistrations.map((r) => ({
        date: r.createdAt.toISOString().split("T")[0],
        count: r._count,
      })),
      revenueByDay: revenueByDay.map((r) => ({
        date: r.createdAt.toISOString().split("T")[0],
        revenue: r._sum.amount || 0,
      })),
      topUsers: topUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        isVip: u.isVip,
        completedTests: u._count.testAttempts,
      })),
      recentPurchases: recentPurchases.map((p) => ({
        id: p.id,
        user: p.user.name,
        type: p.type,
        amount: p.amount,
        packageName: p.bundle?.name || p.vipPackage?.name || "N/A",
        createdAt: p.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    return handleAdminError(res, error, "Ошибка получения статистики");
  }
});

// ==================== GET /topics ====================

router.get("/topics", async (req: Request, res: Response) => {
  try {
    await requireAdmin(req);

    const subjectId = req.query.subjectId as string | undefined;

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

    return successResponse(res, { topics });
  } catch (error) {
    return handleAdminError(res, error, "Ошибка получения тем");
  }
});

// ==================== POST /topics ====================

const createTopicSchema = z.object({
  name: z.string().min(2),
  nameKz: z.string().optional(),
  subjectId: z.string(),
  description: z.string().optional(),
  order: z.number().default(0),
});

router.post("/topics", async (req: Request, res: Response) => {
  try {
    const admin = await requireAdmin(req);

    const body = req.body;
    const validation = createTopicSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, validation.error.issues[0].message);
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

    return successResponse(res, {
      topic,
      message: "Тема успешно создана",
    }, 201);
  } catch (error) {
    return handleAdminError(res, error, "Ошибка создания темы");
  }
});

// ==================== GET /users ====================

router.get("/users", async (req: Request, res: Response) => {
  try {
    await requireAdmin(req);

    const page = parseInt((req.query.page as string) || "1");
    const limit = parseInt((req.query.limit as string) || "50");
    const search = req.query.search as string | undefined;
    const role = req.query.role as string | undefined;
    const isVip = req.query.isVip as string | undefined;

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { telegramUsername: { contains: search } },
      ];
    }

    if (role) where.role = role;
    if (isVip === "true") where.isVip = true;
    if (isVip === "false") where.isVip = false;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          role: true,
          isVip: true,
          vipExpiresAt: true,
          telegramId: true,
          telegramUsername: true,
          phone: true,
          isActive: true,
          createdAt: true,
          selectedCombination: {
            select: { name: true },
          },
          _count: {
            select: {
              testAttempts: true,
              purchases: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return successResponse(res, {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleAdminError(res, error, "Ошибка получения пользователей");
  }
});

// ==================== PUT /users ====================

const updateUserSchema = z.object({
  userId: z.string(),
  role: z.enum(["user", "admin", "moderator"]).optional(),
  isActive: z.boolean().optional(),
  isVip: z.boolean().optional(),
  vipExpiresAt: z.string().datetime().optional().nullable(),
});

router.put("/users", async (req: Request, res: Response) => {
  try {
    const admin = await requireAdmin(req);

    const body = req.body;
    const validation = updateUserSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, validation.error.issues[0].message);
    }

    const data = validation.data;

    const updateData: Record<string, unknown> = {};
    if (data.role) updateData.role = data.role;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.isVip !== undefined) updateData.isVip = data.isVip;
    if (data.vipExpiresAt !== undefined) {
      updateData.vipExpiresAt = data.vipExpiresAt ? new Date(data.vipExpiresAt) : null;
    }

    const user = await prisma.user.update({
      where: { id: data.userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isVip: true,
        vipExpiresAt: true,
        isActive: true,
      },
    });

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: admin.id,
        action: "update",
        entity: "user",
        entityId: data.userId,
        details: JSON.stringify(updateData),
      },
    });

    return successResponse(res, {
      user,
      message: "Пользователь успешно обновлен",
    });
  } catch (error) {
    return handleAdminError(res, error, "Ошибка обновления пользователя");
  }
});

export default router;
