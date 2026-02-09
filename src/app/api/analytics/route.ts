import prisma from "@/lib/prisma";
import { getCurrentUser, isVipActive } from "@/lib/auth";
import { successResponse, unauthorizedResponse, serverErrorResponse } from "@/lib/api-response";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return unauthorizedResponse("Необходимо авторизоваться");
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
      return successResponse({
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
          .sort((a, b) => a.percentage - b.percentage) // Sort by weakest first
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
    const typeStats: Record<string, { total: number; correct: number }> = {};
    for (const attempt of attempts) {
      for (const answer of attempt.answers) {
        const type = answer.question.type;
        if (!typeStats[type]) {
          typeStats[type] = { total: 0, correct: 0 };
        }
        typeStats[type].total++;
        if (answer.isCorrect) {
          typeStats[type].correct++;
        }
      }
    }

    const byType = Object.entries(typeStats).map(([type, stats]) => ({
      type,
      typeName: getTypeName(type),
      total: stats.total,
      correct: stats.correct,
      percentage: Math.round((stats.correct / stats.total) * 100),
    }));

    return successResponse({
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
    return serverErrorResponse("Ошибка при получении аналитики");
  }
}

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
