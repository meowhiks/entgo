import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { addDays } from "@/lib/utils";

const purchaseSchema = z.object({
  type: z.enum(["bundle", "vip"]),
  packageId: z.string().min(1),
});

/**
 * POST /api/packages/purchase
 * Purchase a test bundle or VIP subscription
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorizedResponse("Необходима авторизация");
    }

    const body = await request.json();
    const validation = purchaseSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse("Неверные данные запроса");
    }

    const { type, packageId } = validation.data;

    if (type === "bundle") {
      // Purchase test bundle
      const bundle = await prisma.testBundle.findUnique({
        where: { id: packageId },
      });

      if (!bundle) {
        return errorResponse("Пакет тестов не найден");
      }

      if (!bundle.isActive) {
        return errorResponse("Этот пакет больше не доступен");
      }

      // Create purchase record
      const purchase = await prisma.purchase.create({
        data: {
          userId: user.id,
          bundleId: bundle.id,
          type: "bundle",
          amount: bundle.price,
          currency: "KZT",
          status: "completed", // TODO: Integrate with payment system
          testsRemaining: bundle.testsCount,
        },
      });

      return successResponse({
        purchaseId: purchase.id,
        type: "bundle",
        testsCount: bundle.testsCount,
        testsRemaining: bundle.testsCount,
        amount: bundle.price,
        message: `Пакет "${bundle.name}" успешно приобретён!`,
      });
    } else if (type === "vip") {
      // Purchase VIP subscription
      const vipPackage = await prisma.vipPackage.findUnique({
        where: { id: packageId },
      });

      if (!vipPackage) {
        return errorResponse("VIP пакет не найден");
      }

      if (!vipPackage.isActive) {
        return errorResponse("Этот VIP пакет больше не доступен");
      }

      // Calculate new expiration date
      const now = new Date();
      let newExpiresAt: Date;

      if (user.isVip && user.vipExpiresAt && new Date(user.vipExpiresAt) > now) {
        // Extend existing subscription
        newExpiresAt = addDays(new Date(user.vipExpiresAt), vipPackage.durationDays);
      } else {
        // New subscription
        newExpiresAt = addDays(now, vipPackage.durationDays);
      }

      // Create purchase record
      const purchase = await prisma.purchase.create({
        data: {
          userId: user.id,
          vipPackageId: vipPackage.id,
          type: "vip_subscription",
          amount: vipPackage.price,
          currency: "KZT",
          status: "completed", // TODO: Integrate with payment system
        },
      });

      // Update user's VIP status
      await prisma.user.update({
        where: { id: user.id },
        data: {
          isVip: true,
          vipExpiresAt: newExpiresAt,
        },
      });

      // Activate streak protection
      await prisma.streak.update({
        where: { userId: user.id },
        data: { streakProtected: true },
      });

      return successResponse({
        purchaseId: purchase.id,
        type: "vip",
        durationDays: vipPackage.durationDays,
        expiresAt: newExpiresAt.toISOString(),
        amount: vipPackage.price,
        message: `VIP подписка "${vipPackage.name}" успешно активирована!`,
      });
    }

    return errorResponse("Неизвестный тип покупки");
  } catch (error) {
    console.error("Error processing purchase:", error);
    return errorResponse("Ошибка обработки покупки");
  }
}
