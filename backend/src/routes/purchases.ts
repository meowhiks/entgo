import { Router, Request, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { getCurrentUser } from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "../lib/api-response";

const router = Router();

// ==================== GET / ====================

router.get("/", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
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

    return successResponse(res, { purchases });
  } catch (error) {
    console.error("Get purchases error:", error);
    return serverErrorResponse(res, "Ошибка при получении покупок");
  }
});

// ==================== POST / ====================

const purchaseSchema = z.object({
  testId: z.string().optional(),
  type: z.enum(["test", "vip_subscription"]),
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
    }

    const body = req.body;
    const validation = purchaseSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, validation.error.issues[0].message);
    }

    const { testId, type } = validation.data;

    if (type === "test") {
      if (!testId) {
        return errorResponse(res, "Необходимо указать ID теста");
      }

      const test = await prisma.test.findUnique({
        where: { id: testId },
      });

      if (!test) {
        return notFoundResponse(res, "Тест не найден");
      }

      if (test.isFree) {
        return errorResponse(res, "Этот тест бесплатный");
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
        return errorResponse(res, "Вы уже приобрели этот тест");
      }

      // Create purchase (in real app, integrate with payment provider)
      const purchase = await prisma.purchase.create({
        data: {
          userId: user.id,
          testId,
          type: "test",
          amount: test.price,
          currency: "KZT",
          status: "completed",
        },
      });

      return successResponse(res, {
        purchase,
        message: "Тест успешно приобретен",
      }, 201);
    }

    if (type === "vip_subscription") {
      // VIP subscription prices (example)
      const VIP_PRICES: Record<string, number> = {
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
          status: "completed",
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

      return successResponse(res, {
        purchase,
        message: "VIP подписка успешно активирована",
        vipExpiresAt: vipExpiry,
      }, 201);
    }

    return errorResponse(res, "Неизвестный тип покупки");
  } catch (error) {
    console.error("Create purchase error:", error);
    return serverErrorResponse(res, "Ошибка при создании покупки");
  }
});

export default router;
