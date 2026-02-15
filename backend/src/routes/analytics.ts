import { Router, Request, Response } from "express";
import prisma from "../lib/prisma";
import { getCurrentUser, isVipActive } from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "../lib/api-response";
import { calculatePercentage, getQuestionTypeName } from "../lib/utils";
import { WEAK_TOPIC_THRESHOLD } from "../lib/constants";

const router = Router();

// ==================== Helper functions ====================

function getTypeName(type: string): string {
  const names: Record<string, string> = {
    single: "Одиночный выбор",
    multiple: "Множественный выбор",
    matching: "Соответствие",
    context: "Контекстные задания",
  };
  return names[type] || type;
}

function generateRecommendations(
  weakTopics: { name: string; subjectName: string; percentage: number }[],
  bySubject: { name: string; percentage: number }[]
): string[] {
  const recommendations: string[] = [];

  // Recommend weak topics
  for (const topic of weakTopics.slice(0, 3)) {
    recommendations.push(
      `Уделите больше внимания теме "${topic.name}" (${topic.subjectName}) - ${topic.percentage}% правильных ответов`
    );
  }

  // Recommend weak subjects
  const weakSubjects = bySubject.filter((s) => s.percentage < 60);
  for (const subject of weakSubjects.slice(0, 2)) {
    recommendations.push(
      `Рекомендуем дополнительную практику по предмету "${subject.name}" - ${subject.percentage}% правильных ответов`
    );
  }

  if (recommendations.length === 0) {
    recommendations.push("Отличная работа! Продолжайте в том же духе.");
  }

  return recommendations;
}

// ==================== GET / ====================

router.get("/", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
    }

    const isVip = isVipActive({ isVip: user.isVip, vipExpiresAt: user.vipExpiresAt });

    // Get all completed attempts
    const attempts = await prisma.testAttempt.findMany({
      where: {
        userId: user.id,
        status: "completed",
      },
      include: {
        test: true,
        answers: {
          include: {
            question: {
              include: {
                subject: true,
                topic: true,
              },
            },
          },
        },
      },
      orderBy: { completedAt: "desc" },
    });

    if (attempts.length === 0) {
      return successResponse(res, {
        overall: {
          totalTests: 0,
          averageScore: 0,
          averagePercentage: 0,
          totalTimeMinutes: 0,
          bestScore: 0,
        },
        bySubject: [],
        byTopic: [],
        recentTests: [],
        isVip,
      });
    }

    // Overall stats
    const totalTests = attempts.length;
    const totalScore = attempts.reduce((sum, a) => sum + a.score, 0);
    const totalMaxScore = attempts.reduce((sum, a) => sum + a.maxScore, 0);
    const totalTime = attempts.reduce((sum, a) => sum + a.timeSpentSeconds, 0);
    const bestScore = Math.max(...attempts.map((a) => a.score));

    // Stats by subject
    const subjectStats: Record<string, {
      name: string;
      totalQuestions: number;
      correctAnswers: number;
      totalScore: number;
      maxScore: number;
    }> = {};

    // Stats by topic (VIP only)
    const topicStats: Record<string, {
      name: string;
      subjectName: string;
      totalQuestions: number;
      correctAnswers: number;
    }> = {};

    for (const attempt of attempts) {
      for (const answer of attempt.answers) {
        const subjectId = answer.question.subjectId;
        const subjectName = answer.question.subject.name;
        const topicId = answer.question.topicId;
        const topicName = answer.question.topic?.name;

        // Subject stats
        if (!subjectStats[subjectId]) {
          subjectStats[subjectId] = {
            name: subjectName,
            totalQuestions: 0,
            correctAnswers: 0,
            totalScore: 0,
            maxScore: 0,
          };
        }
        subjectStats[subjectId].totalQuestions++;
        subjectStats[subjectId].maxScore += answer.question.points;
        if (answer.isCorrect) {
          subjectStats[subjectId].correctAnswers++;
          subjectStats[subjectId].totalScore += answer.pointsEarned;
        }

        // Topic stats (VIP only)
        if (isVip && topicId && topicName) {
          if (!topicStats[topicId]) {
            topicStats[topicId] = {
              name: topicName,
              subjectName,
              totalQuestions: 0,
              correctAnswers: 0,
            };
          }
          topicStats[topicId].totalQuestions++;
          if (answer.isCorrect) {
            topicStats[topicId].correctAnswers++;
          }
        }
      }
    }

    // Convert to arrays and calculate percentages
    const bySubject = Object.entries(subjectStats).map(([id, stats]) => ({
      id,
      ...stats,
      percentage: Math.round((stats.correctAnswers / stats.totalQuestions) * 100),
    }));

    const byTopic = isVip
      ? Object.entries(topicStats)
          .map(([id, stats]) => ({
            id,
            ...stats,
            percentage: Math.round((stats.correctAnswers / stats.totalQuestions) * 100),
          }))
          .sort((a, b) => a.percentage - b.percentage)
      : [];

    // Weak topics (VIP) - topics with < 50% correct
    const weakTopics = isVip
      ? byTopic.filter((t) => t.percentage < 50).slice(0, 5)
      : [];

    // Recent tests
    const recentTests = attempts.slice(0, 5).map((a) => ({
      id: a.id,
      testTitle: a.test.title,
      score: a.score,
      maxScore: a.maxScore,
      percentage: Math.round((a.score / a.maxScore) * 100),
      completedAt: a.completedAt,
      timeSpentMinutes: Math.round(a.timeSpentSeconds / 60),
    }));

    // Question type stats
    const typeStatsMap: Record<string, { total: number; correct: number }> = {};
    for (const attempt of attempts) {
      for (const answer of attempt.answers) {
        const type = answer.question.type;
        if (!typeStatsMap[type]) {
          typeStatsMap[type] = { total: 0, correct: 0 };
        }
        typeStatsMap[type].total++;
        if (answer.isCorrect) {
          typeStatsMap[type].correct++;
        }
      }
    }

    const byType = Object.entries(typeStatsMap).map(([type, stats]) => ({
      type,
      typeName: getTypeName(type),
      total: stats.total,
      correct: stats.correct,
      percentage: Math.round((stats.correct / stats.total) * 100),
    }));

    return successResponse(res, {
      overall: {
        totalTests,
        averageScore: Math.round(totalScore / totalTests),
        averagePercentage: Math.round((totalScore / totalMaxScore) * 100),
        totalTimeMinutes: Math.round(totalTime / 60),
        bestScore,
      },
      bySubject,
      byTopic: isVip ? byTopic : [],
      byType,
      weakTopics,
      recentTests,
      recommendations: isVip ? generateRecommendations(weakTopics, bySubject) : [],
      isVip,
    });
  } catch (error) {
    console.error("Get analytics error:", error);
    return serverErrorResponse(res, "Ошибка при получении аналитики");
  }
});

// ==================== GET /detailed ====================

router.get("/detailed", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return unauthorizedResponse(res, "Необходима авторизация");
    }

    const attemptId = req.query.attemptId as string | undefined;

    if (!attemptId) {
      return errorResponse(res, "Не указан ID попытки");
    }

    // Get the attempt
    const attempt = await prisma.testAttempt.findUnique({
      where: { id: attemptId },
      include: {
        test: {
          include: {
            combination: true,
          },
        },
        answers: {
          include: {
            question: {
              include: {
                topic: true,
                subject: true,
                options: true,
              },
            },
          },
        },
      },
    });

    if (!attempt) {
      return notFoundResponse(res, "Попытка не найдена");
    }

    if (attempt.userId !== user.id) {
      return unauthorizedResponse(res, "Нет доступа к этой попытке");
    }

    if (attempt.status !== "completed") {
      return errorResponse(res, "Тест не завершён");
    }

    const isVip = isVipActive(user);

    // Calculate analytics
    const timeSpentMinutes = Math.round(attempt.timeSpentSeconds / 60);
    const averageTimePerQuestion =
      attempt.answers.length > 0
        ? Math.round(attempt.timeSpentSeconds / attempt.answers.length)
        : 0;

    // By subject
    const bySubjectMap: Record<
      string,
      {
        code: string;
        name: string;
        score: number;
        maxScore: number;
        correctCount: number;
        totalCount: number;
      }
    > = {};

    // By topic
    const byTopicMap: Record<
      string,
      {
        topicId: string;
        topicName: string;
        subjectName: string;
        correctCount: number;
        totalCount: number;
      }
    > = {};

    // By type
    const byTypeMap: Record<
      string,
      {
        type: string;
        typeName: string;
        correctCount: number;
        totalCount: number;
      }
    > = {};

    // Wrong answers
    const wrongAnswers: Array<{
      questionNumber: number;
      questionId: string;
      questionText: string;
      topicName: string;
      subjectName: string;
      selectedAnswer: string[];
      correctAnswer: string[];
      explanation?: string;
    }> = [];

    for (let i = 0; i < attempt.answers.length; i++) {
      const answer = attempt.answers[i];
      const question = answer.question;

      // By subject
      const subjectCode = question.subject.code;
      if (!bySubjectMap[subjectCode]) {
        bySubjectMap[subjectCode] = {
          code: subjectCode,
          name: question.subject.name,
          score: 0,
          maxScore: 0,
          correctCount: 0,
          totalCount: 0,
        };
      }
      bySubjectMap[subjectCode].score += answer.pointsEarned;
      bySubjectMap[subjectCode].maxScore += question.points;
      bySubjectMap[subjectCode].totalCount++;
      if (answer.isCorrect) bySubjectMap[subjectCode].correctCount++;

      // By topic
      if (question.topic) {
        const topicId = question.topic.id;
        if (!byTopicMap[topicId]) {
          byTopicMap[topicId] = {
            topicId,
            topicName: question.topic.name,
            subjectName: question.subject.name,
            correctCount: 0,
            totalCount: 0,
          };
        }
        byTopicMap[topicId].totalCount++;
        if (answer.isCorrect) byTopicMap[topicId].correctCount++;
      }

      // By type
      const type = question.type;
      if (!byTypeMap[type]) {
        byTypeMap[type] = {
          type,
          typeName: getQuestionTypeName(type),
          correctCount: 0,
          totalCount: 0,
        };
      }
      byTypeMap[type].totalCount++;
      if (answer.isCorrect) byTypeMap[type].correctCount++;

      // Wrong answers
      if (!answer.isCorrect) {
        let selectedOptions: string[] = [];
        try {
          selectedOptions = JSON.parse(answer.selectedOptions);
        } catch {
          selectedOptions = [answer.selectedOptions];
        }

        const correctLabels = question.options
          .filter((o) => o.isCorrect)
          .map((o) => o.label);

        wrongAnswers.push({
          questionNumber: i + 1,
          questionId: question.id,
          questionText:
            question.text.substring(0, 200) +
            (question.text.length > 200 ? "..." : ""),
          topicName: question.topic?.name || "Без темы",
          subjectName: question.subject.name,
          selectedAnswer: selectedOptions,
          correctAnswer: correctLabels,
          explanation: isVip ? question.explanation || undefined : undefined,
        });
      }
    }

    // Calculate percentages
    const bySubject = Object.values(bySubjectMap).map((s) => ({
      ...s,
      percentage: calculatePercentage(s.score, s.maxScore),
    }));

    const byTopic = Object.values(byTopicMap)
      .map((t) => ({
        ...t,
        percentage: calculatePercentage(t.correctCount, t.totalCount),
        isWeak: calculatePercentage(t.correctCount, t.totalCount) < WEAK_TOPIC_THRESHOLD,
      }))
      .sort((a, b) => a.percentage - b.percentage);

    const byType = Object.values(byTypeMap).map((t) => ({
      ...t,
      percentage: calculatePercentage(t.correctCount, t.totalCount),
    }));

    // Generate recommendations (VIP only)
    const recommendations: string[] = [];
    if (isVip) {
      const weakSubjects = bySubject.filter((s) => s.percentage < 50);
      if (weakSubjects.length > 0) {
        recommendations.push(
          `Обратите внимание на предметы: ${weakSubjects.map((s) => s.name).join(", ")}`
        );
      }

      const weakTopics = byTopic.filter((t) => t.isWeak).slice(0, 3);
      if (weakTopics.length > 0) {
        recommendations.push(
          `Слабые темы для повторения: ${weakTopics.map((t) => t.topicName).join(", ")}`
        );
      }

      const avgPercentage =
        bySubject.reduce((sum, s) => sum + s.percentage, 0) / bySubject.length;
      if (avgPercentage >= 80) {
        recommendations.push("Отличный результат! Продолжайте в том же духе.");
      } else if (avgPercentage >= 60) {
        recommendations.push(
          "Хороший уровень. Сосредоточьтесь на слабых местах."
        );
      } else {
        recommendations.push(
          "Рекомендуем систематическое повторение материала."
        );
      }
    }

    return successResponse(res, {
      attempt: {
        id: attempt.id,
        testTitle: attempt.test.title,
        combinationName: attempt.test.combination?.name || "Пробный вариант",
        score: attempt.score,
        maxScore: attempt.maxScore,
        percentage: calculatePercentage(attempt.score, attempt.maxScore),
        correctAnswers: attempt.correctAnswers,
        totalQuestions: attempt.answers.length,
        timeSpentMinutes,
        averageTimePerQuestion,
        completedAt: attempt.completedAt?.toISOString(),
        watermarkId: attempt.watermarkId,
      },
      bySubject,
      byTopic: isVip ? byTopic : byTopic.slice(0, 5),
      byType,
      wrongAnswers: isVip ? wrongAnswers : wrongAnswers.slice(0, 10),
      recommendations: isVip ? recommendations : [],
      canDownloadPdf: isVip,
      isVip,
    });
  } catch (error) {
    console.error("Error fetching detailed analytics:", error);
    return errorResponse(res, "Ошибка загрузки аналитики");
  }
});

export default router;
