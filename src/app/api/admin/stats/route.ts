import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * GET /api/admin/stats
 * Get platform statistics
 */
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    // Overall stats
    const [
      totalUsers,
      activeUsers,
      vipUsers,
      totalQuestions,
      totalTests,
      completedTests,
      totalRevenue,
      recentPurchases,
    ] = await Promise.all([
      // Total users
      prisma.user.count(),

      // Active users (logged in last 30 days)
      prisma.user.count({
        where: {
          testAttempts: {
            some: {
              createdAt: {
                gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
              },
            },
          },
        },
      }),

      // VIP users
      prisma.user.count({
        where: {
          isVip: true,
          vipExpiresAt: {
            gte: new Date(),
          },
        },
      }),

      // Total questions
      prisma.question.count(),

      // Total tests started
      prisma.testAttempt.count(),

      // Completed tests
      prisma.testAttempt.count({
        where: { status: "completed" },
      }),

      // Total revenue
      prisma.purchase.aggregate({
        where: { status: "completed" },
        _sum: { amount: true },
      }),

      // Recent purchases
      prisma.purchase.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          bundle: {
            select: { name: true },
          },
          vipPackage: {
            select: { name: true },
          },
        },
      }),
    ]);

    // Questions by subject
    const questionsBySubject = await prisma.subject.findMany({
      select: {
        id: true,
        name: true,
        code: true,
        _count: {
          select: { questions: true },
        },
      },
      orderBy: { order: "asc" },
    });

    // User registrations by day (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const userRegistrations = await prisma.user.groupBy({
      by: ["createdAt"],
      where: {
        createdAt: { gte: thirtyDaysAgo },
      },
      _count: true,
    });

    // Revenue by day (last 30 days)
    const revenueByDay = await prisma.purchase.groupBy({
      by: ["createdAt"],
      where: {
        status: "completed",
        createdAt: { gte: thirtyDaysAgo },
      },
      _sum: {
        amount: true,
      },
    });

    // Top users by tests completed
    const topUsers = await prisma.user.findMany({
      take: 10,
      select: {
        id: true,
        name: true,
        email: true,
        isVip: true,
        _count: {
          select: {
            testAttempts: {
              where: { status: "completed" },
            },
          },
        },
      },
      orderBy: {
        testAttempts: {
          _count: "desc",
        },
      },
    });

    return successResponse({
      overview: {
        totalUsers,
        activeUsers,
        vipUsers,
        totalQuestions,
        totalTests,
        completedTests,
        totalRevenue: totalRevenue._sum.amount || 0,
      },
      questionsBySubject: questionsBySubject.map((s) => ({
        subject: s.name,
        code: s.code,
        count: s._count.questions,
      })),
      userRegistrations: userRegistrations.map((r) => ({
        date: r.createdAt.toISOString().split("T")[0],
        count: r._count,
      })),
      revenueByDay: revenueByDay.map((r) => ({
        date: r.createdAt.toISOString().split("T")[0],
        revenue: r._sum.amount || 0,
      })),
      topUsers: topUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        isVip: u.isVip,
        completedTests: u._count.testAttempts,
      })),
      recentPurchases: recentPurchases.map((p) => ({
        id: p.id,
        user: p.user.name,
        type: p.type,
        amount: p.amount,
        packageName: p.bundle?.name || p.vipPackage?.name || "N/A",
        createdAt: p.createdAt.toISOString(),
      })),
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "Unauthorized") {
        return unauthorizedResponse("Необходима авторизация");
      }
      if (error.message.startsWith("Forbidden")) {
        return errorResponse("Доступ запрещен", 403);
      }
    }
    console.error("Get stats error:", error);
    return serverErrorResponse("Ошибка получения статистики");
  }
}
