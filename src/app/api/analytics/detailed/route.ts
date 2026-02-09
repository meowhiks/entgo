import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  notFoundResponse,
} from "@/lib/api-response";
import { isVipActive, calculatePercentage, getQuestionTypeName } from "@/lib/utils";
import { WEAK_TOPIC_THRESHOLD } from "@/lib/constants";

/**
 * GET /api/analytics/detailed
 * Get detailed analytics for a specific test attempt
 */
export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorizedResponse("Необходима авторизация");
    }

    const { searchParams } = new URL(request.url);
    const attemptId = searchParams.get("attemptId");

    if (!attemptId) {
      return errorResponse("Не указан ID попытки");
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
      return notFoundResponse("Попытка не найдена");
    }

    if (attempt.userId !== user.id) {
      return unauthorizedResponse("Нет доступа к этой попытке");
    }

    if (attempt.status !== "completed") {
      return errorResponse("Тест не завершён");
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

    return successResponse({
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
    return errorResponse("Ошибка загрузки аналитики");
  }
}
