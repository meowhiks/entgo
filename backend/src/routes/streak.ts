import { Router, Request, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { getCurrentUser, isVipActive } from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "../lib/api-response";

const router = Router();

// ==================== GET / ====================

router.get("/", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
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

    return successResponse(res, {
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
    return serverErrorResponse(res, "Ошибка при получении данных streak");
  }
});

// ==================== POST /complete ====================

const completeSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string(),
      selectedOptions: z.array(z.string()),
    })
  ),
});

async function updateStreak(userId: string) {
  const streak = await prisma.streak.findUnique({
    where: { userId },
  });

  if (!streak) {
    await prisma.streak.create({
      data: {
        userId,
        currentStreak: 1,
        maxStreak: 1,
        lastActivityAt: new Date(),
      },
    });
    return;
  }

  const newStreak = streak.currentStreak + 1;
  const newMaxStreak = Math.max(streak.maxStreak, newStreak);

  await prisma.streak.update({
    where: { userId },
    data: {
      currentStreak: newStreak,
      maxStreak: newMaxStreak,
      lastActivityAt: new Date(),
    },
  });
}

router.post("/complete", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
    }

    const body = req.body;
    const validation = completeSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, validation.error.issues[0].message);
    }

    const { answers } = validation.data;

    // Get questions with correct answers
    const questionIds = answers.map((a) => a.questionId);
    const questions = await prisma.question.findMany({
      where: { id: { in: questionIds } },
      include: { options: true },
    });

    // Calculate correct answers
    let correctCount = 0;
    const results: { questionId: string; isCorrect: boolean; correctOptions: string[] }[] = [];

    for (const answer of answers) {
      const question = questions.find((q) => q.id === answer.questionId);
      if (!question) continue;

      const correctOptions = question.options
        .filter((o) => o.isCorrect)
        .map((o) => o.label);

      const sortedSelected = [...answer.selectedOptions].sort();
      const sortedCorrect = [...correctOptions].sort();
      const isCorrect = JSON.stringify(sortedSelected) === JSON.stringify(sortedCorrect);

      if (isCorrect) correctCount++;

      results.push({
        questionId: answer.questionId,
        isCorrect,
        correctOptions,
      });
    }

    // Update streak history for today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const existingHistory = await prisma.streakHistory.findFirst({
      where: {
        userId: user.id,
        date: { gte: todayStart },
      },
    });

    const isVip = isVipActive({ isVip: user.isVip, vipExpiresAt: user.vipExpiresAt });
    const maxQuestions = isVip ? 30 : 10;

    if (existingHistory) {
      // Update existing
      const newQuestionsAnswered = existingHistory.questionsAnswered + answers.length;
      const newCorrectAnswers = existingHistory.correctAnswers + correctCount;
      const isCompleted = newQuestionsAnswered >= maxQuestions;

      await prisma.streakHistory.update({
        where: { id: existingHistory.id },
        data: {
          questionsAnswered: newQuestionsAnswered,
          correctAnswers: newCorrectAnswers,
          completed: isCompleted,
        },
      });

      // Update streak if completed for first time today
      if (isCompleted && !existingHistory.completed) {
        await updateStreak(user.id);
      }
    } else {
      // Create new
      const isCompleted = answers.length >= maxQuestions;

      await prisma.streakHistory.create({
        data: {
          userId: user.id,
          date: new Date(),
          questionsAnswered: answers.length,
          correctAnswers: correctCount,
          completed: isCompleted,
        },
      });

      // Update streak if completed
      if (isCompleted) {
        await updateStreak(user.id);
      }
    }

    // Get updated streak info
    const streak = await prisma.streak.findUnique({
      where: { userId: user.id },
    });

    const updatedHistory = await prisma.streakHistory.findFirst({
      where: {
        userId: user.id,
        date: { gte: todayStart },
      },
    });

    return successResponse(res, {
      results,
      summary: {
        totalQuestions: answers.length,
        correctAnswers: correctCount,
        percentage: Math.round((correctCount / answers.length) * 100),
      },
      streak: {
        current: streak?.currentStreak || 0,
        max: streak?.maxStreak || 0,
      },
      today: {
        completed: updatedHistory?.completed || false,
        questionsAnswered: updatedHistory?.questionsAnswered || 0,
        maxQuestions,
      },
      isVip,
      // Only show correct answers for VIP
      detailedResults: isVip ? results : undefined,
    });
  } catch (error) {
    console.error("Complete streak error:", error);
    return serverErrorResponse(res, "Ошибка при сохранении результатов");
  }
});

// ==================== GET /questions ====================

router.get("/questions", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
    }

    const subjectId = req.query.subject as string | undefined;
    const topicId = req.query.topic as string | undefined;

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
      return errorResponse(res, "Вы уже ответили на все вопросы сегодня. Приходите завтра!");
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
        return errorResponse(res, "Нет доступных вопросов");
      }

      return successResponse(res, {
        questions: fallbackQuestions,
        remaining: remainingQuestions,
        isVip,
      });
    }

    // Shuffle and take remaining
    const shuffled = allQuestions.sort(() => Math.random() - 0.5);
    const questionsToReturn = shuffled.slice(0, remainingQuestions);

    return successResponse(res, {
      questions: questionsToReturn,
      remaining: remainingQuestions,
      isVip,
    });
  } catch (error) {
    console.error("Get streak questions error:", error);
    return serverErrorResponse(res, "Ошибка при получении вопросов");
  }
});

export default router;
