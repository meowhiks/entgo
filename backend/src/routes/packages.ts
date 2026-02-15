import { Router, Request, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { getCurrentUser } from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
} from "../lib/api-response";
import { addDays } from "../lib/utils";

const router = Router();

// ==================== GET / ====================

router.get("/", async (req: Request, res: Response) => {
  try {
    // Get active test bundles
    const testBundles = await prisma.testBundle.findMany({
      where: { isActive: true },
      orderBy: { testsCount: "asc" },
      select: {
        id: true,
        name: true,
        testsCount: true,
        price: true,
      },
    });

    // Calculate price per test for each bundle
    const bundlesWithPricePerTest = testBundles.map((bundle) => ({
      ...bundle,
      pricePerTest: Math.round(bundle.price / bundle.testsCount),
      savings:
        bundle.testsCount > 1
          ? Math.round((1 - bundle.price / bundle.testsCount / 350) * 100)
          : 0,
    }));

    // Get active VIP packages
    const vipPackages = await prisma.vipPackage.findMany({
      where: { isActive: true },
      orderBy: { durationDays: "asc" },
      select: {
        id: true,
        name: true,
        durationDays: true,
        price: true,
        features: true,
      },
    });

    // Parse features JSON
    const vipPackagesWithFeatures = vipPackages.map((pkg) => ({
      ...pkg,
      features: pkg.features ? JSON.parse(pkg.features) : [],
      pricePerDay: Math.round(pkg.price / pkg.durationDays),
    }));

    return successResponse(res, {
      testBundles: bundlesWithPricePerTest,
      vipPackages: vipPackagesWithFeatures,
    });
  } catch (error) {
    console.error("Error fetching packages:", error);
    return errorResponse(res, "Ошибка загрузки пакетов");
  }
});

// ==================== POST /purchase ====================

const purchaseSchema = z.object({
  type: z.enum(["bundle", "vip"]),
  packageId: z.string().min(1),
});

router.post("/purchase", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return unauthorizedResponse(res, "Необходима авторизация");
    }

    const body = req.body;
    const validation = purchaseSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, "Неверные данные запроса");
    }

    const { type, packageId } = validation.data;

    if (type === "bundle") {
      // Purchase test bundle
      const bundle = await prisma.testBundle.findUnique({
        where: { id: packageId },
      });

      if (!bundle) {
        return errorResponse(res, "Пакет тестов не найден");
      }

      if (!bundle.isActive) {
        return errorResponse(res, "Этот пакет больше не доступен");
      }

      // Create purchase record
      const purchase = await prisma.purchase.create({
        data: {
          userId: user.id,
          bundleId: bundle.id,
          type: "bundle",
          amount: bundle.price,
          currency: "KZT",
          status: "completed",
          testsRemaining: bundle.testsCount,
        },
      });

      return successResponse(res, {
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
        return errorResponse(res, "VIP пакет не найден");
      }

      if (!vipPackage.isActive) {
        return errorResponse(res, "Этот VIP пакет больше не доступен");
      }

      // Calculate new expiration date
      const now = new Date();
      let newExpiresAt: Date;

      if (user.isVip && user.vipExpiresAt && new Date(user.vipExpiresAt) > now) {
        newExpiresAt = addDays(new Date(user.vipExpiresAt), vipPackage.durationDays);
      } else {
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
          status: "completed",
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

      return successResponse(res, {
        purchaseId: purchase.id,
        type: "vip",
        durationDays: vipPackage.durationDays,
        expiresAt: newExpiresAt.toISOString(),
        amount: vipPackage.price,
        message: `VIP подписка "${vipPackage.name}" успешно активирована!`,
      });
    }

    return errorResponse(res, "Неизвестный тип покупки");
  } catch (error) {
    console.error("Error processing purchase:", error);
    return errorResponse(res, "Ошибка обработки покупки");
  }
});

export default router;
