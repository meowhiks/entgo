import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { successResponse, serverErrorResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const combinationId = searchParams.get("combination");
    const isFree = searchParams.get("free");

    const user = await getCurrentUser();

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

    return successResponse({ tests: testsWithStatus });
  } catch (error) {
    console.error("Get tests error:", error);
    return serverErrorResponse("Ошибка при получении тестов");
  }
}
