import { Router, Request, Response } from "express";
import prisma from "../lib/prisma";
import { getCurrentUser } from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
} from "../lib/api-response";
import { isVipActive, calculatePercentage } from "../lib/utils";

const router = Router();

// ==================== GET / ====================

router.get("/", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return unauthorizedResponse(res, "Необходима авторизация");
    }

    const limit = parseInt((req.query.limit as string) || "10");
    const offset = parseInt((req.query.offset as string) || "0");

    const isVip = isVipActive(user);

    // Get total count
    const totalCount = await prisma.testAttempt.count({
      where: {
        userId: user.id,
        status: "completed",
      },
    });

    // Get attempts
    const attempts = await prisma.testAttempt.findMany({
      where: {
        userId: user.id,
        status: "completed",
      },
      orderBy: { completedAt: "desc" },
      take: limit,
      skip: offset,
      include: {
        test: {
          include: {
            combination: true,
          },
        },
      },
    });

    // For non-VIP users, limit detailed view to last 5 attempts
    const recentAttemptIds = attempts.slice(0, 5).map((a) => a.id);

    const historyItems = attempts.map((attempt) => {
      const canViewDetails = isVip || recentAttemptIds.includes(attempt.id);

      return {
        id: attempt.id,
        testTitle: attempt.test.title,
        combinationName: attempt.test.combination?.name || "Пробный вариант",
        score: attempt.score,
        maxScore: attempt.maxScore,
        percentage: calculatePercentage(attempt.score, attempt.maxScore),
        completedAt: attempt.completedAt?.toISOString(),
        timeSpentMinutes: Math.round(attempt.timeSpentSeconds / 60),
        canViewDetails,
      };
    });

    return successResponse(res, {
      attempts: historyItems,
      pagination: {
        total: totalCount,
        limit,
        offset,
        hasMore: offset + limit < totalCount,
      },
      isVip,
    });
  } catch (error) {
    console.error("Error fetching history:", error);
    return errorResponse(res, "Ошибка загрузки истории");
  }
});

export default router;
