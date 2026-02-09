/**
 * Cron job to send streak reminders
 * Should run daily at 20:00 (8 PM)
 */

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { sendStreakReminderEmail } from "@/lib/email";

/**
 * GET /api/cron/send-streak-reminders
 * Send reminders to users who haven't completed today's streak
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

    return successResponse({
      message: "Streak reminders sent",
      stats: {
        total: activeStreaks.length,
        remindersSent,
      },
      timestamp: now.toISOString(),
    });
  } catch (error) {
    console.error("Send streak reminders error:", error);
    return errorResponse("Error sending streak reminders");
  }
}
