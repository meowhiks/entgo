import { Router, Request, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { getCurrentUser, hashPassword, verifyPassword } from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "../lib/api-response";

const router = Router();

// ==================== GET /me ====================

router.get("/me", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
    }

    // Get extended user info
    const userWithStats = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        isVip: true,
        vipExpiresAt: true,
        createdAt: true,
        selectedCombination: {
          include: {
            subjects: true,
          },
        },
        streak: true,
        _count: {
          select: {
            testAttempts: true,
            purchases: true,
          },
        },
      },
    });

    // Get test stats
    const testStats = await prisma.testAttempt.aggregate({
      where: {
        userId: user.id,
        status: "completed",
      },
      _avg: {
        score: true,
      },
      _max: {
        score: true,
      },
      _count: true,
    });

    return successResponse(res, {
      user: userWithStats,
      stats: {
        testsCompleted: testStats._count,
        averageScore: Math.round(testStats._avg.score || 0),
        bestScore: testStats._max.score || 0,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    return serverErrorResponse(res, "Ошибка при получении данных пользователя");
  }
});

// ==================== PATCH /me ====================

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  avatar: z.string().optional(),
  selectedCombinationId: z.string().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).optional(),
});

router.patch("/me", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
    }

    const body = req.body;
    const validation = updateProfileSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, validation.error.issues[0].message);
    }

    const { name, avatar, selectedCombinationId, currentPassword, newPassword } = validation.data;

    // Prepare update data
    const updateData: Record<string, unknown> = {};

    if (name) updateData.name = name;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (selectedCombinationId !== undefined) {
      // Verify combination exists
      if (selectedCombinationId) {
        const combination = await prisma.subjectCombination.findUnique({
          where: { id: selectedCombinationId },
        });
        if (!combination) {
          return errorResponse(res, "Комбинация предметов не найдена");
        }
      }
      updateData.selectedCombinationId = selectedCombinationId || null;
    }

    // Handle password change
    if (newPassword) {
      if (!currentPassword) {
        return errorResponse(res, "Необходимо указать текущий пароль");
      }

      // Get user with password
      const userWithPassword = await prisma.user.findUnique({
        where: { id: user.id },
        select: { password: true },
      });

      if (!userWithPassword || !userWithPassword.password) {
        return errorResponse(res, "Пользователь не найден");
      }

      const isValidPassword = await verifyPassword(currentPassword, userWithPassword.password);
      if (!isValidPassword) {
        return errorResponse(res, "Неверный текущий пароль");
      }

      updateData.password = await hashPassword(newPassword);
    }

    if (Object.keys(updateData).length === 0) {
      return errorResponse(res, "Нет данных для обновления");
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        isVip: true,
        vipExpiresAt: true,
        selectedCombination: {
          include: {
            subjects: true,
          },
        },
      },
    });

    return successResponse(res, {
      user: updatedUser,
      message: "Профиль успешно обновлен",
    });
  } catch (error) {
    console.error("Update user error:", error);
    return serverErrorResponse(res, "Ошибка при обновлении профиля");
  }
});

// ==================== POST /select-combination ====================

const selectCombinationSchema = z.object({
  combinationId: z.string().min(1, "ID комбинации обязателен"),
});

router.post("/select-combination", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
    }

    const body = req.body;
    const validation = selectCombinationSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, validation.error.issues[0].message);
    }

    const { combinationId } = validation.data;

    // Check if combination exists
    const combination = await prisma.subjectCombination.findUnique({
      where: { id: combinationId },
      include: {
        subjects: {
          select: {
            id: true,
            code: true,
            name: true,
            nameKz: true,
          },
        },
      },
    });

    if (!combination) {
      return errorResponse(res, "Комбинация предметов не найдена");
    }

    // Update user's selected combination
    await prisma.user.update({
      where: { id: user.id },
      data: {
        selectedCombinationId: combinationId,
      },
    });

    return successResponse(res, {
      message: "Комбинация предметов успешно выбрана",
      combination: {
        id: combination.id,
        name: combination.name,
        code: combination.code,
        isCreative: combination.isCreative,
        maxScore: combination.maxScore,
        totalQuestions: combination.totalQuestions,
        timeMinutes: combination.timeMinutes,
        subjects: combination.subjects,
      },
    });
  } catch (error) {
    console.error("Select combination error:", error);
    return serverErrorResponse(res, "Ошибка при выборе комбинации");
  }
});

// ==================== GET /select-combination ====================

router.get("/select-combination", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
    }

    if (!user.selectedCombinationId) {
      return successResponse(res, {
        selected: false,
        combination: null,
      });
    }

    const combination = await prisma.subjectCombination.findUnique({
      where: { id: user.selectedCombinationId },
      include: {
        subjects: {
          select: {
            id: true,
            code: true,
            name: true,
            nameKz: true,
          },
        },
      },
    });

    return successResponse(res, {
      selected: true,
      combination: combination
        ? {
            id: combination.id,
            name: combination.name,
            code: combination.code,
            isCreative: combination.isCreative,
            maxScore: combination.maxScore,
            totalQuestions: combination.totalQuestions,
            timeMinutes: combination.timeMinutes,
            subjects: combination.subjects,
          }
        : null,
    });
  } catch (error) {
    console.error("Get combination error:", error);
    return serverErrorResponse(res, "Ошибка при получении комбинации");
  }
});

export default router;
