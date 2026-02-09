/**
 * Cron job to reset streaks for inactive users
 * Should run daily at 00:00
 */

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { sendStreakReminderEmail } from "@/lib/email";

/**
 * GET /api/cron/reset-streaks
 * Reset streaks for users who didn't complete today's task
 */
export async function GET(request: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return errorResponse("Unauthorized", 401);
    }

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);

    // Find users with active streaks who didn't complete yesterday's task
    const activeStreaks = await prisma.streak.findMany({
      where: {
        currentStreak: { gt: 0 },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            isVip: true,
            vipExpiresAt: true,
          },
        },
      },
    });

    let resetCount = 0;
    let protectedCount = 0;
    const remindersToSend: Array<{ email: string; name: string; streak: number }> = [];

    for (const streak of activeStreaks) {
      // Check if user completed yesterday's task
      const yesterdayHistory = await prisma.streakHistory.findFirst({
        where: {
          userId: streak.userId,
          date: { gte: yesterdayStart, lt: todayStart },
          completed: true,
        },
      });

      if (yesterdayHistory) {
        // User completed yesterday's task, update lastActivityAt
        await prisma.streak.update({
          where: { id: streak.id },
          data: { lastActivityAt: yesterdayHistory.date },
        });
        continue;
      }

      // User didn't complete yesterday's task
      const isVipActive =
        streak.user.isVip &&
        streak.user.vipExpiresAt &&
        new Date(streak.user.vipExpiresAt) > now;

      if (isVipActive && streak.streakProtected) {
        // VIP with protection - use protection
        await prisma.streak.update({
          where: { id: streak.id },
          data: {
            streakProtected: false, // Use up protection
            protectionsUsed: streak.protectionsUsed + 1,
          },
        });
        protectedCount++;

        // Send reminder about used protection
        if (streak.user.email) {
          remindersToSend.push({
            email: streak.user.email,
            name: streak.user.name,
            streak: streak.currentStreak,
          });
        }
      } else {
        // Reset streak
        await prisma.streak.update({
          where: { id: streak.id },
          data: {
            currentStreak: 0,
            lastActivityAt: now,
          },
        });
        resetCount++;
      }
    }

    // Send reminder emails (async, don't wait)
    for (const reminder of remindersToSend) {
      sendStreakReminderEmail(reminder.email, reminder.name, reminder.streak).catch(
        (error) => {
          console.error("Error sending streak reminder:", error);
        }
      );
    }

    return successResponse({
      message: "Streak reset completed",
      stats: {
        total: activeStreaks.length,
        reset: resetCount,
        protected: protectedCount,
        reminders: remindersToSend.length,
      },
      timestamp: now.toISOString(),
    });
  } catch (error) {
    console.error("Reset streaks error:", error);
    return errorResponse("Error resetting streaks");
  }
}
