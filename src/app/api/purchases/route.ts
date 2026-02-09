import { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { successResponse, unauthorizedResponse, notFoundResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";

const purchaseSchema = z.object({
  testId: z.string().optional(),
  type: z.enum(["test", "vip_subscription"]),
});

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return unauthorizedResponse("Необходимо авторизоваться");
    }

    const purchases = await prisma.purchase.findMany({
      where: { userId: user.id },
      include: {
        test: {
          select: {
            id: true,
            title: true,
            description: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return successResponse({ purchases });
  } catch (error) {
    console.error("Get purchases error:", error);
    return serverErrorResponse("Ошибка при получении покупок");
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return unauthorizedResponse("Необходимо авторизоваться");
    }

    const body = await request.json();
    const validation = purchaseSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message);
    }

    const { testId, type } = validation.data;

    if (type === "test") {
      if (!testId) {
        return errorResponse("Необходимо указать ID теста");
      }

      const test = await prisma.test.findUnique({
        where: { id: testId },
      });

      if (!test) {
        return notFoundResponse("Тест не найден");
      }

      if (test.isFree) {
        return errorResponse("Этот тест бесплатный");
      }

      // Check if already purchased
      const existingPurchase = await prisma.purchase.findFirst({
        where: {
          userId: user.id,
          testId,
          status: "completed",
        },
      });

      if (existingPurchase) {
        return errorResponse("Вы уже приобрели этот тест");
      }

      // Create purchase (in real app, integrate with payment provider)
      const purchase = await prisma.purchase.create({
        data: {
          userId: user.id,
          testId,
          type: "test",
          amount: test.price,
          currency: "KZT",
          status: "completed", // In production, this would be "pending" until payment confirmed
        },
      });

      return successResponse({
        purchase,
        message: "Тест успешно приобретен",
      }, 201);
    }

    if (type === "vip_subscription") {
      // VIP subscription prices (example)
      const VIP_PRICES = {
        monthly: 4990,
        yearly: 39990,
      };

      const duration = (body.duration as "monthly" | "yearly") || "monthly";
      const price = VIP_PRICES[duration] || VIP_PRICES.monthly;

      // Create purchase
      const purchase = await prisma.purchase.create({
        data: {
          userId: user.id,
          type: "vip_subscription",
          amount: price,
          currency: "KZT",
          status: "completed", // In production, pending until payment
        },
      });

      // Update user VIP status
      const vipExpiry = new Date();
      if (duration === "monthly") {
        vipExpiry.setMonth(vipExpiry.getMonth() + 1);
      } else {
        vipExpiry.setFullYear(vipExpiry.getFullYear() + 1);
      }

      await prisma.user.update({
        where: { id: user.id },
        data: {
          isVip: true,
          vipExpiresAt: vipExpiry,
        },
      });

      // Activate streak protection
      await prisma.streak.update({
        where: { userId: user.id },
        data: { streakProtected: true },
      });

      return successResponse({
        purchase,
        message: "VIP подписка успешно активирована",
        vipExpiresAt: vipExpiry,
      }, 201);
    }

    return errorResponse("Неизвестный тип покупки");
  } catch (error) {
    console.error("Create purchase error:", error);
    return serverErrorResponse("Ошибка при создании покупки");
  }
}
