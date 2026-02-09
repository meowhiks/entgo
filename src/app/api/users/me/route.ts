import { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { successResponse, unauthorizedResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  avatar: z.string().optional(),
  selectedCombinationId: z.string().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).optional(),
});

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return unauthorizedResponse("Необходимо авторизоваться");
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

    return successResponse({
      user: userWithStats,
      stats: {
        testsCompleted: testStats._count,
        averageScore: Math.round(testStats._avg.score || 0),
        bestScore: testStats._max.score || 0,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    return serverErrorResponse("Ошибка при получении данных пользователя");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return unauthorizedResponse("Необходимо авторизоваться");
    }

    const body = await request.json();
    const validation = updateProfileSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message);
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
          return errorResponse("Комбинация предметов не найдена");
        }
      }
      updateData.selectedCombinationId = selectedCombinationId || null;
    }

    // Handle password change
    if (newPassword) {
      if (!currentPassword) {
        return errorResponse("Необходимо указать текущий пароль");
      }

      // Get user with password
      const userWithPassword = await prisma.user.findUnique({
        where: { id: user.id },
        select: { password: true },
      });

      if (!userWithPassword || !userWithPassword.password) {
        return errorResponse("Пользователь не найден");
      }

      const isValidPassword = await verifyPassword(currentPassword, userWithPassword.password);
      if (!isValidPassword) {
        return errorResponse("Неверный текущий пароль");
      }

      updateData.password = await hashPassword(newPassword);
    }

    if (Object.keys(updateData).length === 0) {
      return errorResponse("Нет данных для обновления");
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

    return successResponse({
      user: updatedUser,
      message: "Профиль успешно обновлен",
    });
  } catch (error) {
    console.error("Update user error:", error);
    return serverErrorResponse("Ошибка при обновлении профиля");
  }
}
