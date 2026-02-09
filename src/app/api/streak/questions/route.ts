import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser, isVipActive } from "@/lib/auth";
import { successResponse, unauthorizedResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return unauthorizedResponse("Необходимо авторизоваться");
    }

    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get("subject");
    const topicId = searchParams.get("topic");

    // Check today's progress
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayHistory = await prisma.streakHistory.findFirst({
      where: {
        userId: user.id,
        date: { gte: todayStart },
      },
    });

    const isVip = isVipActive({ isVip: user.isVip, vipExpiresAt: user.vipExpiresAt });
    const maxQuestions = isVip ? 30 : 10;
    const alreadyAnswered = todayHistory?.questionsAnswered || 0;

    if (alreadyAnswered >= maxQuestions) {
      return errorResponse("Вы уже ответили на все вопросы сегодня. Приходите завтра!");
    }

    const remainingQuestions = maxQuestions - alreadyAnswered;

    // Build filter
    const where: Record<string, unknown> = {
      isStreakQuestion: true,
    };

    // VIP can choose subject/topic
    if (isVip && subjectId) {
      where.subjectId = subjectId;
      if (topicId) {
        where.topicId = topicId;
      }
    }

    // Get random questions
    const allQuestions = await prisma.question.findMany({
      where,
      include: {
        options: {
          orderBy: { order: "asc" },
          select: {
            id: true,
            label: true,
            text: true,
            imageUrl: true,
          },
        },
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        topic: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (allQuestions.length === 0) {
      // Fallback: get any questions
      const fallbackQuestions = await prisma.question.findMany({
        take: remainingQuestions,
        include: {
          options: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              label: true,
              text: true,
              imageUrl: true,
            },
          },
          subject: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          topic: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (fallbackQuestions.length === 0) {
        return errorResponse("Нет доступных вопросов");
      }

      return successResponse({
        questions: fallbackQuestions,
        remaining: remainingQuestions,
        isVip,
      });
    }

    // Shuffle and take remaining
    const shuffled = allQuestions.sort(() => Math.random() - 0.5);
    const questions = shuffled.slice(0, remainingQuestions);

    return successResponse({
      questions,
      remaining: remainingQuestions,
      isVip,
    });
  } catch (error) {
    console.error("Get streak questions error:", error);
    return serverErrorResponse("Ошибка при получении вопросов");
  }
}
