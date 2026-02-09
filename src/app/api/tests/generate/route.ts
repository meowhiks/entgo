import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { successResponse, errorResponse, unauthorizedResponse } from "@/lib/api-response";
import { generateENTTest, getQuestionIds } from "@/lib/test-generator";
import { generateId, generateWatermarkId, stringifyJSON } from "@/lib/utils";

/**
 * POST /api/tests/generate
 * Generate a new ENT test based on user's selected combination
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorizedResponse("Необходима авторизация");
    }

    const body = await request.json().catch(() => ({}));
    const { combinationId } = body;

    // Get combination - from request or user's selected combination
    const targetCombinationId = combinationId || user.selectedCombinationId;

    if (!targetCombinationId) {
      return errorResponse("Необходимо выбрать комбинацию предметов");
    }

    // Check if user has access (free test available or has purchased tests)
    const hasFreeAttempt = await checkFreeAttemptAvailable(user.id);
    const hasPurchasedTests = await checkPurchasedTestsAvailable(user.id);

    if (!hasFreeAttempt && !hasPurchasedTests) {
      return errorResponse("У вас нет доступных тестов. Приобретите пакет тестов или VIP подписку.");
    }

    // Generate the test
    const generatedTest = await generateENTTest(targetCombinationId);

    // Get or create a test record for this combination
    const combination = await prisma.subjectCombination.findUnique({
      where: { id: targetCombinationId },
    });

    if (!combination) {
      return errorResponse("Комбинация предметов не найдена");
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
      // Create a new test record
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

    return successResponse({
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
      error instanceof Error ? error.message : "Ошибка генерации теста"
    );
  }
}

/**
 * Check if user has a free attempt available
 */
async function checkFreeAttemptAvailable(userId: string): Promise<boolean> {
  // User gets 1 free attempt ever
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

/**
 * Check if user has purchased tests available
 */
async function checkPurchasedTestsAvailable(userId: string): Promise<boolean> {
  // Check for VIP subscription
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isVip: true, vipExpiresAt: true },
  });

  if (user?.isVip && user.vipExpiresAt && new Date(user.vipExpiresAt) > new Date()) {
    return true;
  }

  // Check for purchased test bundles with remaining tests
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

/**
 * Decrease purchased tests count
 */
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

/**
 * Mark free attempt as used (by creating a record)
 */
async function markFreeAttemptUsed(userId: string): Promise<void> {
  // The attempt is already created, so this is tracked automatically
  // Free attempts are identified by tests with isFree: true
}
