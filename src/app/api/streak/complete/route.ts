import { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser, isVipActive } from "@/lib/auth";
import { successResponse, unauthorizedResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";

const completeSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string(),
      selectedOptions: z.array(z.string()),
    })
  ),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return unauthorizedResponse("Необходимо авторизоваться");
    }

    const body = await request.json();
    const validation = completeSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message);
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

    return successResponse({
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
    return serverErrorResponse("Ошибка при сохранении результатов");
  }
}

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
