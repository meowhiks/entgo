import prisma from "@/lib/prisma";
import { getCurrentUser, isVipActive } from "@/lib/auth";
import { successResponse, unauthorizedResponse, serverErrorResponse } from "@/lib/api-response";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return unauthorizedResponse("Необходимо авторизоваться");
    }

    // Get or create streak
    let streak = await prisma.streak.findUnique({
      where: { userId: user.id },
    });

    if (!streak) {
      streak = await prisma.streak.create({
        data: {
          userId: user.id,
          currentStreak: 0,
          maxStreak: 0,
        },
      });
    }

    // Check if streak needs to be reset (missed a day)
    const now = new Date();
    const lastActivity = streak.lastActivityAt ? new Date(streak.lastActivityAt) : null;

    if (lastActivity) {
      const daysSinceLastActivity = Math.floor(
        (now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysSinceLastActivity > 1) {
        // User missed a day
        const isVip = isVipActive({ isVip: user.isVip, vipExpiresAt: user.vipExpiresAt });

        if (streak.streakProtected && isVip) {
          // VIP protection - don't reset, just remove protection
          streak = await prisma.streak.update({
            where: { userId: user.id },
            data: { streakProtected: false },
          });
        } else {
          // Reset streak
          streak = await prisma.streak.update({
            where: { userId: user.id },
            data: { currentStreak: 0 },
          });
        }
      }
    }

    // Get today's streak history
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayHistory = await prisma.streakHistory.findFirst({
      where: {
        userId: user.id,
        date: {
          gte: todayStart,
        },
      },
    });

    // Calculate streak level
    const currentStreak = streak.currentStreak;
    let level: string;
    if (currentStreak <= 2) level = "Новичок";
    else if (currentStreak <= 6) level = "Bronze";
    else if (currentStreak <= 14) level = "Silver";
    else level = "Gold";

    const isVip = isVipActive({ isVip: user.isVip, vipExpiresAt: user.vipExpiresAt });
    const maxQuestionsPerDay = isVip ? 30 : 10;

    return successResponse({
      streak: {
        current: streak.currentStreak,
        max: streak.maxStreak,
        level,
        lastActivityAt: streak.lastActivityAt,
        isProtected: streak.streakProtected,
      },
      today: {
        completed: todayHistory?.completed || false,
        questionsAnswered: todayHistory?.questionsAnswered || 0,
        correctAnswers: todayHistory?.correctAnswers || 0,
        maxQuestions: maxQuestionsPerDay,
      },
      isVip,
    });
  } catch (error) {
    console.error("Get streak error:", error);
    return serverErrorResponse("Ошибка при получении данных streak");
  }
}
