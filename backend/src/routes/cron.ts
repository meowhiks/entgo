import { Router, Request, Response } from "express";
import prisma from "../lib/prisma";
import { successResponse, errorResponse } from "../lib/api-response";
import { sendVipExpiringEmail, sendVipExpiredEmail, sendStreakReminderEmail } from "../lib/email";

const router = Router();

// ==================== GET /check-vip-expiry ====================

router.get("/check-vip-expiry", async (req: Request, res: Response) => {
  try {
    // Verify cron secret
    const authHeader = req.headers.authorization;
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return errorResponse(res, "Unauthorized", 401);
    }

    const now = new Date();
    const threeDaysFromNow = new Date(now);
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

    // Find VIP users expiring in 3 days
    const expiringIn3Days = await prisma.user.findMany({
      where: {
        isVip: true,
        vipExpiresAt: {
          gte: now,
          lte: threeDaysFromNow,
        },
        email: { not: undefined },
      },
      select: {
        id: true,
        name: true,
        email: true,
        vipExpiresAt: true,
      },
    });

    // Find expired VIP users (today)
    const expiredToday = await prisma.user.findMany({
      where: {
        isVip: true,
        vipExpiresAt: {
          lt: now,
        },
        email: { not: undefined },
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    // Send expiring notifications
    for (const user of expiringIn3Days) {
      if (!user.email || !user.vipExpiresAt) continue;

      const daysLeft = Math.ceil(
        (user.vipExpiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );

      sendVipExpiringEmail(user.email, user.name, daysLeft).catch((error) => {
        console.error("Error sending VIP expiring email:", error);
      });
    }

    // Send expired notifications and deactivate VIP
    for (const user of expiredToday) {
      if (!user.email) continue;

      // Deactivate VIP
      await prisma.user.update({
        where: { id: user.id },
        data: {
          isVip: false,
        },
      });

      // Deactivate streak protection
      await prisma.streak.updateMany({
        where: { userId: user.id },
        data: { streakProtected: false },
      });

      // Send notification
      sendVipExpiredEmail(user.email, user.name).catch((error) => {
        console.error("Error sending VIP expired email:", error);
      });
    }

    return successResponse(res, {
      message: "VIP expiry check completed",
      stats: {
        expiringIn3Days: expiringIn3Days.length,
        expiredToday: expiredToday.length,
      },
      timestamp: now.toISOString(),
    });
  } catch (error) {
    console.error("Check VIP expiry error:", error);
    return errorResponse(res, "Error checking VIP expiry");
  }
});

// ==================== GET /reset-streaks ====================

router.get("/reset-streaks", async (req: Request, res: Response) => {
  try {
    // Verify cron secret
    const authHeader = req.headers.authorization;
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return errorResponse(res, "Unauthorized", 401);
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
      const isVipActiveNow =
        streak.user.isVip &&
        streak.user.vipExpiresAt &&
        new Date(streak.user.vipExpiresAt) > now;

      if (isVipActiveNow && streak.streakProtected) {
        // VIP with protection - use protection
        await prisma.streak.update({
          where: { id: streak.id },
          data: {
            streakProtected: false,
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

    return successResponse(res, {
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
    return errorResponse(res, "Error resetting streaks");
  }
});

// ==================== GET /send-streak-reminders ====================

router.get("/send-streak-reminders", async (req: Request, res: Response) => {
  try {
    // Verify cron secret
    const authHeader = req.headers.authorization;
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return errorResponse(res, "Unauthorized", 401);
    }

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Find users with active streaks who haven't completed today's task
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
          },
        },
      },
    });

    let remindersSent = 0;

    for (const streak of activeStreaks) {
      // Check if user completed today's task
      const todayHistory = await prisma.streakHistory.findFirst({
        where: {
          userId: streak.userId,
          date: { gte: todayStart },
          completed: true,
        },
      });

      if (!todayHistory && streak.user.email) {
        // User hasn't completed today's task - send reminder
        sendStreakReminderEmail(
          streak.user.email,
          streak.user.name,
          streak.currentStreak
        ).catch((error) => {
          console.error("Error sending streak reminder:", error);
        });

        remindersSent++;
      }
    }

    return successResponse(res, {
      message: "Streak reminders sent",
      stats: {
        total: activeStreaks.length,
        remindersSent,
      },
      timestamp: now.toISOString(),
    });
  } catch (error) {
    console.error("Send streak reminders error:", error);
    return errorResponse(res, "Error sending streak reminders");
  }
});

export default router;
