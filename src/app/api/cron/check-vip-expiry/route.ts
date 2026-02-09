/**
 * Cron job to check VIP expiry and send notifications
 * Should run daily at 10:00
 */

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { sendVipExpiringEmail, sendVipExpiredEmail } from "@/lib/email";

/**
 * GET /api/cron/check-vip-expiry
 * Check VIP subscriptions and send expiry notifications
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

    return successResponse({
      message: "VIP expiry check completed",
      stats: {
        expiringIn3Days: expiringIn3Days.length,
        expiredToday: expiredToday.length,
      },
      timestamp: now.toISOString(),
    });
  } catch (error) {
    console.error("Check VIP expiry error:", error);
    return errorResponse("Error checking VIP expiry");
  }
}
