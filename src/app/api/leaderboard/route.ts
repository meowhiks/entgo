import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { successResponse, serverErrorResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "overall"; // overall, monthly, weekly
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = parseInt(searchParams.get("offset") || "0");

    const user = await getCurrentUser();

    // Build date filter based on type
    let dateFilter: Date | undefined;
    const now = new Date();

    if (type === "weekly") {
      dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (type === "monthly") {
      dateFilter = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    // Get top users by test scores
    const topUsers = await prisma.testAttempt.groupBy({
      by: ["userId"],
      where: {
        status: "completed",
        ...(dateFilter ? { completedAt: { gte: dateFilter } } : {}),
      },
      _max: {
        score: true,
      },
      _count: {
        id: true,
      },
      orderBy: {
        _max: {
          score: "desc",
        },
      },
      take: limit,
      skip: offset,
    });

    // Get user details
    const userIds = topUsers.map((u) => u.userId);
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: {
        id: true,
        name: true,
        avatar: true,
        streak: {
          select: {
            currentStreak: true,
            maxStreak: true,
          },
        },
      },
    });

    // Combine data
    const leaderboard = topUsers.map((entry, index) => {
      const userData = users.find((u) => u.id === entry.userId);
      return {
        rank: offset + index + 1,
        userId: entry.userId,
        name: userData?.name || "Пользователь",
        avatar: userData?.avatar || userData?.name?.substring(0, 2).toUpperCase() || "U",
        score: entry._max.score || 0,
        testsCompleted: entry._count.id,
        streak: userData?.streak?.currentStreak || 0,
      };
    });

    // Get current user's rank if logged in
    let currentUserRank = null;
    if (user) {
      const userBestScore = await prisma.testAttempt.findFirst({
        where: {
          userId: user.id,
          status: "completed",
          ...(dateFilter ? { completedAt: { gte: dateFilter } } : {}),
        },
        orderBy: { score: "desc" },
        select: { score: true },
      });

      if (userBestScore) {
        const usersAbove = await prisma.testAttempt.groupBy({
          by: ["userId"],
          where: {
            status: "completed",
            ...(dateFilter ? { completedAt: { gte: dateFilter } } : {}),
          },
          _max: {
            score: true,
          },
          having: {
            score: {
              _max: {
                gt: userBestScore.score,
              },
            },
          },
        });

        const userTestsCount = await prisma.testAttempt.count({
          where: {
            userId: user.id,
            status: "completed",
            ...(dateFilter ? { completedAt: { gte: dateFilter } } : {}),
          },
        });

        currentUserRank = {
          rank: usersAbove.length + 1,
          name: user.name,
          avatar: user.avatar || user.name.substring(0, 2).toUpperCase(),
          score: userBestScore.score,
          testsCompleted: userTestsCount,
          streak: user.streak?.currentStreak || 0,
        };
      }
    }

    return successResponse({
      leaderboard,
      currentUser: currentUserRank,
      type,
      pagination: {
        limit,
        offset,
        hasMore: leaderboard.length === limit,
      },
    });
  } catch (error) {
    console.error("Get leaderboard error:", error);
    return serverErrorResponse("Ошибка при получении рейтинга");
  }
}
