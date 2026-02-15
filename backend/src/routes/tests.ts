import { Router, Request, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { getCurrentUser } from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "../lib/api-response";
import { calculateQuestionPoints } from "../lib/scoring";
import {
  isVipActive,
  calculatePercentage,
  stringifyJSON,
  getQuestionTypeName,
  generateId,
  generateWatermarkId,
} from "../lib/utils";
import { generateENTTest, getQuestionIds } from "../lib/test-generator";
import { WEAK_TOPIC_THRESHOLD } from "../lib/constants";

const router = Router();

// ==================== Helper functions ====================

async function checkFreeAttemptAvailable(userId: string): Promise<boolean> {
  const attemptCount = await prisma.testAttempt.count({
    where: {
      userId,
      test: {
        isFree: true,
      },
    },
  });
  return attemptCount === 0;
}

async function checkPurchasedTestsAvailable(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isVip: true, vipExpiresAt: true },
  });

  if (user?.isVip && user.vipExpiresAt && new Date(user.vipExpiresAt) > new Date()) {
    return true;
  }

  const purchase = await prisma.purchase.findFirst({
    where: {
      userId,
      type: "bundle",
      status: "completed",
      testsRemaining: { gt: 0 },
    },
  });

  return !!purchase;
}

async function decreasePurchasedTests(userId: string): Promise<void> {
  const purchase = await prisma.purchase.findFirst({
    where: {
      userId,
      type: "bundle",
      status: "completed",
      testsRemaining: { gt: 0 },
    },
    orderBy: { createdAt: "asc" },
  });

  if (purchase && purchase.testsRemaining !== null) {
    await prisma.purchase.update({
      where: { id: purchase.id },
      data: { testsRemaining: purchase.testsRemaining - 1 },
    });
  }
}

async function markFreeAttemptUsed(userId: string): Promise<void> {
  // The attempt is already created, so this is tracked automatically
  // Free attempts are identified by tests with isFree: true
}

// ==================== GET / ====================

router.get("/", async (req: Request, res: Response) => {
  try {
    const combinationId = req.query.combination as string | undefined;
    const isFree = req.query.free as string | undefined;

    const user = await getCurrentUser(req);

    // Build filter
    const where: Record<string, unknown> = {
      isPublished: true,
    };

    if (combinationId) {
      where.combinationId = combinationId;
    }

    if (isFree === "true") {
      where.isFree = true;
    } else if (isFree === "false") {
      where.isFree = false;
    }

    const tests = await prisma.test.findMany({
      where,
      include: {
        combination: {
          include: {
            subjects: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
        _count: {
          select: {
            questions: true,
            attempts: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Get user's purchases if logged in
    let purchasedTestIds: string[] = [];
    if (user) {
      const purchases = await prisma.purchase.findMany({
        where: {
          userId: user.id,
          type: "test",
          status: "completed",
        },
        select: {
          testId: true,
        },
      });
      purchasedTestIds = purchases.map((p) => p.testId).filter(Boolean) as string[];
    }

    // Map tests with purchase status
    const testsWithStatus = tests.map((test) => ({
      ...test,
      isPurchased: test.isFree || purchasedTestIds.includes(test.id),
    }));

    return successResponse(res, { tests: testsWithStatus });
  } catch (error) {
    console.error("Get tests error:", error);
    return serverErrorResponse(res, "Ошибка при получении тестов");
  }
});

// ==================== POST /generate ====================

router.post("/generate", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return unauthorizedResponse(res, "Необходима авторизация");
    }

    const body = req.body || {};
    const { combinationId } = body;

    // Get combination - from request or user's selected combination
    const targetCombinationId = combinationId || user.selectedCombinationId;

    if (!targetCombinationId) {
      return errorResponse(res, "Необходимо выбрать комбинацию предметов");
    }

    // Check if user has access (free test available or has purchased tests)
    const hasFreeAttempt = await checkFreeAttemptAvailable(user.id);
    const hasPurchasedTests = await checkPurchasedTestsAvailable(user.id);

    if (!hasFreeAttempt && !hasPurchasedTests) {
      return errorResponse(res, "У вас нет доступных тестов. Приобретите пакет тестов или VIP подписку.");
    }

    // Generate the test
    const generatedTest = await generateENTTest(targetCombinationId);

    // Get or create a test record for this combination
    const combination = await prisma.subjectCombination.findUnique({
      where: { id: targetCombinationId },
    });

    if (!combination) {
      return errorResponse(res, "Комбинация предметов не найдена");
    }

    // Find or create a test for this combination
    let test = await prisma.test.findFirst({
      where: {
        combinationId: targetCombinationId,
        isPublished: true,
        testType: "ent",
      },
    });

    if (!test) {
      test = await prisma.test.create({
        data: {
          title: `ЕНТ - ${combination.name}`,
          description: `Полный вариант ЕНТ для комбинации ${combination.name}`,
          combinationId: targetCombinationId,
          totalQuestions: generatedTest.totalQuestions,
          timeMinutes: generatedTest.timeMinutes,
          maxScore: generatedTest.maxScore,
          price: 0,
          isFree: false,
          isPublished: true,
          isRandomized: true,
          testType: "ent",
          variantsCount: 20,
        },
      });
    }

    // Create test attempt
    const questionIds = getQuestionIds(generatedTest);
    const watermarkId = generateWatermarkId();

    const attempt = await prisma.testAttempt.create({
      data: {
        userId: user.id,
        testId: test.id,
        status: "in_progress",
        maxScore: generatedTest.maxScore,
        questionOrder: stringifyJSON(questionIds),
        watermarkId,
        variantNumber: generatedTest.variantNumber,
        shuffleSeed: generatedTest.shuffleSeed,
      },
    });

    // Decrease available tests if using purchased bundle
    if (!hasFreeAttempt && hasPurchasedTests) {
      await decreasePurchasedTests(user.id);
    }

    // Mark free attempt as used
    if (hasFreeAttempt) {
      await markFreeAttemptUsed(user.id);
    }

    return successResponse(res, {
      attemptId: attempt.id,
      watermarkId: attempt.watermarkId,
      variantNumber: generatedTest.variantNumber,
      test: {
        id: test.id,
        title: test.title,
        timeMinutes: generatedTest.timeMinutes,
        maxScore: generatedTest.maxScore,
        totalQuestions: generatedTest.totalQuestions,
      },
      sections: generatedTest.sections,
    });
  } catch (error) {
    console.error("Error generating test:", error);
    return errorResponse(
      res,
      error instanceof Error ? error.message : "Ошибка генерации теста"
    );
  }
});

// ==================== GET /:id ====================

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await getCurrentUser(req);

    const test = await prisma.test.findUnique({
      where: { id },
      include: {
        combination: {
          include: {
            subjects: true,
          },
        },
        _count: {
          select: {
            questions: true,
            attempts: true,
          },
        },
      },
    });

    if (!test) {
      return notFoundResponse(res, "Тест не найден");
    }

    // Check if user has access
    let hasAccess = test.isFree;

    if (user && !hasAccess) {
      const purchase = await prisma.purchase.findFirst({
        where: {
          userId: user.id,
          testId: test.id,
          status: "completed",
        },
      });
      hasAccess = !!purchase;
    }

    // Get user's attempts if logged in
    let userAttempts: unknown[] = [];
    if (user) {
      userAttempts = await prisma.testAttempt.findMany({
        where: {
          userId: user.id,
          testId: test.id,
        },
        orderBy: { startedAt: "desc" },
        take: 5,
        select: {
          id: true,
          status: true,
          score: true,
          maxScore: true,
          startedAt: true,
          completedAt: true,
          correctAnswers: true,
          totalAnswered: true,
          timeSpentSeconds: true,
        },
      });
    }

    return successResponse(res, {
      test: {
        ...test,
        hasAccess,
        userAttempts,
      },
    });
  } catch (error) {
    console.error("Get test error:", error);
    return serverErrorResponse(res, "Ошибка при получении теста");
  }
});

// ==================== POST /:id/start ====================

router.post("/:id/start", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
    }

    const test = await prisma.test.findUnique({
      where: { id },
      include: {
        questions: {
          include: {
            question: {
              include: {
                options: {
                  orderBy: { order: "asc" },
                },
                subject: true,
                topic: true,
              },
            },
          },
        },
      },
    });

    if (!test) {
      return notFoundResponse(res, "Тест не найден");
    }

    // Check access
    let hasAccess = test.isFree;

    if (!hasAccess) {
      const purchase = await prisma.purchase.findFirst({
        where: {
          userId: user.id,
          testId: test.id,
          status: "completed",
        },
      });
      hasAccess = !!purchase;
    }

    if (!hasAccess) {
      return errorResponse(res, "У вас нет доступа к этому тесту. Пожалуйста, приобретите его.", 403);
    }

    // Check for in-progress attempt
    const existingAttempt = await prisma.testAttempt.findFirst({
      where: {
        userId: user.id,
        testId: test.id,
        status: "in_progress",
      },
    });

    if (existingAttempt) {
      // Return existing attempt
      const questions = test.questions.map((tq) => ({
        id: tq.question.id,
        text: tq.question.text,
        imageUrl: tq.question.imageUrl,
        contextText: tq.question.contextText,
        type: tq.question.type,
        points: tq.question.points,
        subject: tq.question.subject,
        topic: tq.question.topic,
        options: tq.question.options.map((o) => ({
          id: o.id,
          label: o.label,
          text: o.text,
          imageUrl: o.imageUrl,
          matchLabel: o.matchLabel,
        })),
      }));

      // Apply saved question order
      let orderedQuestions = questions;
      if (existingAttempt.questionOrder) {
        const order = JSON.parse(existingAttempt.questionOrder) as string[];
        orderedQuestions = order
          .map((qId) => questions.find((q) => q.id === qId))
          .filter(Boolean) as typeof questions;
      }

      // Get existing answers
      const existingAnswers = await prisma.answer.findMany({
        where: { attemptId: existingAttempt.id },
        select: {
          questionId: true,
          selectedOptions: true,
        },
      });

      const answersMap = existingAnswers.reduce((acc, a) => {
        acc[a.questionId] = JSON.parse(a.selectedOptions);
        return acc;
      }, {} as Record<string, string[]>);

      return successResponse(res, {
        attempt: {
          id: existingAttempt.id,
          status: existingAttempt.status,
          startedAt: existingAttempt.startedAt,
          watermarkId: existingAttempt.watermarkId,
          timeSpentSeconds: existingAttempt.timeSpentSeconds,
        },
        questions: orderedQuestions,
        answers: answersMap,
        test: {
          id: test.id,
          title: test.title,
          timeMinutes: test.timeMinutes,
          maxScore: test.maxScore,
        },
      });
    }

    // Create new attempt
    let questions = test.questions.map((tq) => ({
      id: tq.question.id,
      text: tq.question.text,
      imageUrl: tq.question.imageUrl,
      contextText: tq.question.contextText,
      type: tq.question.type,
      points: tq.question.points,
      subject: tq.question.subject,
      topic: tq.question.topic,
      options: tq.question.options.map((o) => ({
        id: o.id,
        label: o.label,
        text: o.text,
        imageUrl: o.imageUrl,
        matchLabel: o.matchLabel,
      })),
    }));

    // Randomize questions if enabled
    if (test.isRandomized) {
      questions = questions.sort(() => Math.random() - 0.5);
    }

    const questionOrder = questions.map((q) => q.id);

    const attempt = await prisma.testAttempt.create({
      data: {
        userId: user.id,
        testId: test.id,
        maxScore: test.maxScore,
        questionOrder: JSON.stringify(questionOrder),
      },
    });

    return successResponse(res, {
      attempt: {
        id: attempt.id,
        status: attempt.status,
        startedAt: attempt.startedAt,
        watermarkId: attempt.watermarkId,
        timeSpentSeconds: 0,
      },
      questions,
      answers: {},
      test: {
        id: test.id,
        title: test.title,
        timeMinutes: test.timeMinutes,
        maxScore: test.maxScore,
      },
    });
  } catch (error) {
    console.error("Start test error:", error);
    return serverErrorResponse(res, "Ошибка при начале теста");
  }
});

// ==================== POST /:id/submit ====================

const submitSchema = z.object({
  attemptId: z.string(),
  answers: z.record(z.string(), z.array(z.string())),
  timeSpentSeconds: z.number().optional(),
  isComplete: z.boolean().default(false),
});

router.post("/:id/submit", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
    }

    const body = req.body;
    const validation = submitSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, validation.error.issues[0].message);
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
      return notFoundResponse(res, "Попытка не найдена");
    }

    if (attempt.userId !== user.id) {
      return unauthorizedResponse(res, "Нет доступа к этой попытке");
    }

    if (attempt.testId !== id) {
      return errorResponse(res, "Попытка не соответствует тесту");
    }

    if (attempt.status === "completed") {
      return errorResponse(res, "Тест уже завершен");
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
          let parsedSelectedOptions: string[] = [];
          try {
            parsedSelectedOptions = JSON.parse(answer.selectedOptions);
          } catch {
            parsedSelectedOptions = [answer.selectedOptions];
          }

          wrongAnswers.push({
            questionId: answer.questionId,
            questionText: answer.question.text,
            subject: answer.question.subject.name,
            topic: answer.question.topic?.name || null,
            type: answer.question.type,
            selectedOptions: parsedSelectedOptions,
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
        .map(([topicId, stats]) => ({
          topicId,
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

      return successResponse(res, {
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

    return successResponse(res, {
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
    return serverErrorResponse(res, "Ошибка при отправке ответов");
  }
});

export default router;
