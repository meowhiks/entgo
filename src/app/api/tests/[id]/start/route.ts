import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { successResponse, notFoundResponse, unauthorizedResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";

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
      return notFoundResponse("Тест не найден");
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
      return errorResponse("У вас нет доступа к этому тесту. Пожалуйста, приобретите его.", 403);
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

      return successResponse({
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

    return successResponse({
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
    return serverErrorResponse("Ошибка при начале теста");
  }
}
