import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { successResponse, notFoundResponse, unauthorizedResponse, serverErrorResponse } from "@/lib/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();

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
      return notFoundResponse("Тест не найден");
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

    return successResponse({
      test: {
        ...test,
        hasAccess,
        userAttempts,
      },
    });
  } catch (error) {
    console.error("Get test error:", error);
    return serverErrorResponse("Ошибка при получении теста");
  }
}
