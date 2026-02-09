import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  successResponse,
  notFoundResponse,
  unauthorizedResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { calculateQuestionPoints, getCorrectAnswers } from "@/lib/scoring";
import {
  isVipActive,
  calculatePercentage,
  stringifyJSON,
  getQuestionTypeName,
} from "@/lib/utils";
import { WEAK_TOPIC_THRESHOLD } from "@/lib/constants";

const submitSchema = z.object({
  attemptId: z.string(),
  answers: z.record(z.string(), z.array(z.string())), // { questionId: ["A", "B"] }
  timeSpentSeconds: z.number().optional(),
  isComplete: z.boolean().default(false), // true = finish test, false = save progress
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();

    if (!user) {
      return unauthorizedResponse("Необходимо авторизоваться");
    }

    const body = await request.json();
    const validation = submitSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message);
    }

    const { attemptId, answers, timeSpentSeconds, isComplete } = validation.data;

    // Get attempt
    const attempt = await prisma.testAttempt.findUnique({
      where: { id: attemptId },
      include: {
        test: {
          include: {
            combination: true,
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

    if (attempt.testId !== id) {
      return errorResponse("Попытка не соответствует тесту");
    }

    if (attempt.status === "completed") {
      return errorResponse("Тест уже завершен");
    }

    // Get all questions with correct answers
    const questions = await prisma.question.findMany({
      where: {
        id: { in: Object.keys(answers) },
      },
      include: {
        options: true,
        subject: true,
        topic: true,
      },
    });

    const isVip = isVipActive(user);

    // Calculate scores
    let totalScore = 0;
    let correctAnswersCount = 0;
    const answerRecords: {
      attemptId: string;
      userId: string;
      questionId: string;
      selectedOptions: string;
      isCorrect: boolean;
      pointsEarned: number;
      timeSpentSeconds: number;
    }[] = [];

    // Track by subject for subjectScores
    const subjectScores: Record<
      string,
      { score: number; maxScore: number; correct: number; total: number }
    > = {};

    for (const [questionId, selectedOptions] of Object.entries(answers)) {
      const question = questions.find((q) => q.id === questionId);
      if (!question) continue;

      // Use improved scoring logic
      const { points, isCorrect } = calculateQuestionPoints(
        {
          id: question.id,
          subjectId: question.subjectId,
          topicId: question.topicId,
          text: question.text,
          type: question.type,
          points: question.points,
          options: question.options.map((o) => ({
            id: o.id,
            label: o.label,
            text: o.text,
            isCorrect: o.isCorrect,
            matchWith: o.matchWith,
          })),
          subject: question.subject,
        },
        selectedOptions
      );

      if (isCorrect) correctAnswersCount++;
      totalScore += points;

      // Track by subject
      const subjectCode = question.subject.code;
      if (!subjectScores[subjectCode]) {
        subjectScores[subjectCode] = { score: 0, maxScore: 0, correct: 0, total: 0 };
      }
      subjectScores[subjectCode].score += points;
      subjectScores[subjectCode].maxScore += question.points;
      subjectScores[subjectCode].total++;
      if (isCorrect) subjectScores[subjectCode].correct++;

      answerRecords.push({
        attemptId,
        userId: user.id,
        questionId,
        selectedOptions: stringifyJSON(selectedOptions),
        isCorrect,
        pointsEarned: points,
        timeSpentSeconds: 0,
      });
    }

    // Upsert answers
    for (const record of answerRecords) {
      await prisma.answer.upsert({
        where: {
          attemptId_questionId: {
            attemptId: record.attemptId,
            questionId: record.questionId,
          },
        },
        update: {
          selectedOptions: record.selectedOptions,
          isCorrect: record.isCorrect,
          pointsEarned: record.pointsEarned,
        },
        create: record,
      });
    }

    // Update attempt
    const updateData: Record<string, unknown> = {
      score: totalScore,
      correctAnswers: correctAnswersCount,
      totalAnswered: Object.keys(answers).length,
      subjectScores: stringifyJSON(subjectScores),
    };

    if (timeSpentSeconds !== undefined) {
      updateData.timeSpentSeconds = timeSpentSeconds;
    }

    if (isComplete) {
      updateData.status = "completed";
      updateData.completedAt = new Date();
    }

    const updatedAttempt = await prisma.testAttempt.update({
      where: { id: attemptId },
      data: updateData,
    });

    // Return results
    if (isComplete) {
      // Get all answers for detailed results
      const allAnswers = await prisma.answer.findMany({
        where: { attemptId },
        include: {
          question: {
            include: {
              options: true,
              subject: true,
              topic: true,
            },
          },
        },
      });

      // Calculate detailed analytics
      const topicStats: Record<
        string,
        { name: string; subjectName: string; correct: number; total: number }
      > = {};
      const typeStats: Record<string, { correct: number; total: number }> = {};

      const wrongAnswers: Array<{
        questionId: string;
        questionText: string;
        subject: string;
        topic: string | null;
        type: string;
        selectedOptions: string[];
        correctOptions: string[];
        explanation?: string;
      }> = [];

      for (const answer of allAnswers) {
        const topicId = answer.question.topicId;
        const type = answer.question.type;

        // By topic
        if (topicId && answer.question.topic) {
          if (!topicStats[topicId]) {
            topicStats[topicId] = {
              name: answer.question.topic.name,
              subjectName: answer.question.subject.name,
              correct: 0,
              total: 0,
            };
          }
          topicStats[topicId].total++;
          if (answer.isCorrect) topicStats[topicId].correct++;
        }

        // By type
        if (!typeStats[type]) {
          typeStats[type] = { correct: 0, total: 0 };
        }
        typeStats[type].total++;
        if (answer.isCorrect) typeStats[type].correct++;

        // Wrong answers
        if (!answer.isCorrect) {
          let selectedOptions: string[] = [];
          try {
            selectedOptions = JSON.parse(answer.selectedOptions);
          } catch {
            selectedOptions = [answer.selectedOptions];
          }

          wrongAnswers.push({
            questionId: answer.questionId,
            questionText: answer.question.text,
            subject: answer.question.subject.name,
            topic: answer.question.topic?.name || null,
            type: answer.question.type,
            selectedOptions,
            correctOptions: answer.question.options
              .filter((o) => o.isCorrect)
              .map((o) => o.label),
            explanation: isVip ? answer.question.explanation || undefined : undefined,
          });
        }
      }

      // Calculate percentages
      const bySubject = Object.entries(subjectScores).map(([code, stats]) => ({
        code,
        score: stats.score,
        maxScore: stats.maxScore,
        correctCount: stats.correct,
        totalCount: stats.total,
        percentage: calculatePercentage(stats.score, stats.maxScore),
      }));

      const byTopic = Object.entries(topicStats)
        .map(([id, stats]) => ({
          topicId: id,
          topicName: stats.name,
          subjectName: stats.subjectName,
          correctCount: stats.correct,
          totalCount: stats.total,
          percentage: calculatePercentage(stats.correct, stats.total),
          isWeak: calculatePercentage(stats.correct, stats.total) < WEAK_TOPIC_THRESHOLD,
        }))
        .sort((a, b) => a.percentage - b.percentage);

      const byType = Object.entries(typeStats).map(([type, stats]) => ({
        type,
        typeName: getQuestionTypeName(type),
        correctCount: stats.correct,
        totalCount: stats.total,
        percentage: calculatePercentage(stats.correct, stats.total),
      }));

      // Generate recommendations (VIP only)
      const recommendations: string[] = [];
      if (isVip) {
        const weakSubjects = bySubject.filter((s) => s.percentage < 50);
        if (weakSubjects.length > 0) {
          recommendations.push(
            `Рекомендуем уделить больше внимания предметам с низким результатом`
          );
        }

        const weakTopics = byTopic.filter((t) => t.isWeak).slice(0, 3);
        if (weakTopics.length > 0) {
          recommendations.push(
            `Слабые темы для повторения: ${weakTopics.map((t) => t.topicName).join(", ")}`
          );
        }
      }

      return successResponse({
        attempt: {
          id: updatedAttempt.id,
          status: updatedAttempt.status,
          watermarkId: updatedAttempt.watermarkId,
        },
        results: {
          score: totalScore,
          maxScore: attempt.maxScore,
          percentage: calculatePercentage(totalScore, attempt.maxScore),
          correctAnswers: correctAnswersCount,
          totalQuestions: allAnswers.length,
          timeSpentSeconds: updatedAttempt.timeSpentSeconds,
          timeSpentMinutes: Math.round(updatedAttempt.timeSpentSeconds / 60),
        },
        analytics: {
          bySubject,
          byTopic: isVip ? byTopic : byTopic.slice(0, 5),
          byType,
        },
        wrongAnswers: isVip ? wrongAnswers : wrongAnswers.slice(0, 10),
        recommendations: isVip ? recommendations : [],
        canDownloadPdf: isVip,
        isVip,
      });
    }

    return successResponse({
      attempt: {
        id: updatedAttempt.id,
        status: updatedAttempt.status,
        score: updatedAttempt.score,
        correctAnswers: updatedAttempt.correctAnswers,
        totalAnswered: updatedAttempt.totalAnswered,
      },
      saved: true,
    });
  } catch (error) {
    console.error("Submit test error:", error);
    return serverErrorResponse("Ошибка при отправке ответов");
  }
}
