import { Router, Request, Response } from "express";
import { z } from "zod";
import crypto from "crypto";
import prisma from "../lib/prisma";
import { getCurrentUser } from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "../lib/api-response";
import { generateId, addDays } from "../lib/utils";

const router = Router();

// ==================== POST /init ====================

const initPaymentSchema = z.object({
  type: z.enum(["bundle", "vip"]),
  packageId: z.string(),
});

function generateKaspiPayUrl(params: {
  txId: string;
  amount: number;
  description: string;
  phone?: string | null;
}): string {
  const baseUrl = process.env.KASPI_PAY_URL || "https://kaspi.kz/pay";
  const merchantId = process.env.KASPI_MERCHANT_ID || "demo";

  const queryParams = new URLSearchParams({
    merchant: merchantId,
    amount: params.amount.toString(),
    order_id: params.txId,
    description: params.description,
    callback_url: `${process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL}/api/payments/webhook/kaspi`,
  });

  if (params.phone) {
    queryParams.append("phone", params.phone);
  }

  return `${baseUrl}?${queryParams.toString()}`;
}

router.post("/init", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return unauthorizedResponse(res, "Необходима авторизация");
    }

    const body = req.body;
    const validation = initPaymentSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, validation.error.issues[0].message);
    }

    const { type, packageId } = validation.data;

    let amount = 0;
    let packageName = "";
    let bundleId: string | undefined;
    let vipPackageId: string | undefined;

    if (type === "bundle") {
      const bundle = await prisma.testBundle.findUnique({
        where: { id: packageId },
      });

      if (!bundle || !bundle.isActive) {
        return errorResponse(res, "Пакет не найден или недоступен");
      }

      amount = bundle.price;
      packageName = bundle.name;
      bundleId = bundle.id;
    } else {
      const vipPackage = await prisma.vipPackage.findUnique({
        where: { id: packageId },
      });

      if (!vipPackage || !vipPackage.isActive) {
        return errorResponse(res, "VIP пакет не найден или недоступен");
      }

      amount = vipPackage.price;
      packageName = vipPackage.name;
      vipPackageId = vipPackage.id;
    }

    // Create purchase record
    const purchase = await prisma.purchase.create({
      data: {
        userId: user.id,
        bundleId,
        vipPackageId,
        type: type === "bundle" ? "bundle" : "vip_subscription",
        amount,
        currency: "KZT",
        status: "pending",
      },
    });

    // Create payment transaction
    const txId = generateId();
    const transaction = await prisma.paymentTransaction.create({
      data: {
        purchaseId: purchase.id,
        userId: user.id,
        amount,
        currency: "KZT",
        provider: "kaspi",
        providerTxId: txId,
        status: "pending",
        metadata: JSON.stringify({
          packageName,
          type,
        }),
      },
    });

    // Generate Kaspi Pay link/QR
    const kaspiPayUrl = generateKaspiPayUrl({
      txId: transaction.id,
      amount,
      description: `ENTgo - ${packageName}`,
      phone: user.phone,
    });

    return successResponse(res, {
      paymentId: transaction.id,
      purchaseId: purchase.id,
      amount,
      currency: "KZT",
      packageName,
      kaspiPayUrl,
      qrCodeData: kaspiPayUrl,
      status: "pending",
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    }, 201);
  } catch (error) {
    console.error("Init payment error:", error);
    return serverErrorResponse(res, "Ошибка инициализации платежа");
  }
});

// ==================== GET /status ====================

router.get("/status", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return unauthorizedResponse(res, "Необходима авторизация");
    }

    const paymentId = req.query.paymentId as string | undefined;

    if (!paymentId) {
      return errorResponse(res, "ID платежа обязателен");
    }

    const transaction = await prisma.paymentTransaction.findUnique({
      where: { id: paymentId },
      include: {
        purchase: {
          include: {
            bundle: { select: { name: true, testsCount: true } },
            vipPackage: { select: { name: true, durationDays: true } },
          },
        },
      },
    });

    if (!transaction) {
      return errorResponse(res, "Платеж не найден");
    }

    if (transaction.userId !== user.id) {
      return errorResponse(res, "Нет доступа к этому платежу", 403);
    }

    return successResponse(res, {
      paymentId: transaction.id,
      status: transaction.status,
      amount: transaction.amount,
      currency: transaction.currency,
      provider: transaction.provider,
      purchase: transaction.purchase ? {
        id: transaction.purchase.id,
        type: transaction.purchase.type,
        packageName: transaction.purchase.bundle?.name || transaction.purchase.vipPackage?.name,
        testsCount: transaction.purchase.bundle?.testsCount,
        durationDays: transaction.purchase.vipPackage?.durationDays,
      } : null,
      createdAt: transaction.createdAt.toISOString(),
      completedAt: transaction.completedAt?.toISOString(),
      errorMessage: transaction.errorMessage,
    });
  } catch (error) {
    console.error("Get payment status error:", error);
    return serverErrorResponse(res, "Ошибка получения статуса платежа");
  }
});

// ==================== POST /webhook/kaspi ====================

const kaspiWebhookSchema = z.object({
  txn_id: z.string(),
  order_id: z.string(),
  amount: z.number(),
  status: z.enum(["success", "failed", "pending"]),
  signature: z.string(),
  timestamp: z.string(),
});

function verifyKaspiSignature(data: z.infer<typeof kaspiWebhookSchema>): boolean {
  const secretKey = process.env.KASPI_SECRET_KEY;
  if (!secretKey) {
    console.error("KASPI_SECRET_KEY not configured");
    return false;
  }

  const signatureString = `${data.txn_id}:${data.order_id}:${data.amount}:${data.status}:${data.timestamp}`;

  const calculatedSignature = crypto
    .createHmac("sha256", secretKey)
    .update(signatureString)
    .digest("hex");

  return calculatedSignature === data.signature;
}

async function handleSuccessfulPayment(purchase: {
  id: string;
  userId: string;
  type: string;
  bundleId: string | null;
  vipPackageId: string | null;
  bundle: { testsCount: number } | null;
  vipPackage: { durationDays: number } | null;
}) {
  const updateData: Record<string, unknown> = { status: "completed" };

  if (purchase.type === "bundle" && purchase.bundle) {
    updateData.testsRemaining = purchase.bundle.testsCount;
  }

  await prisma.purchase.update({
    where: { id: purchase.id },
    data: updateData,
  });

  if (purchase.type === "vip_subscription" && purchase.vipPackage) {
    const user = await prisma.user.findUnique({
      where: { id: purchase.userId },
      select: { isVip: true, vipExpiresAt: true },
    });

    if (!user) return;

    const now = new Date();
    let newExpiresAt: Date;

    if (user.isVip && user.vipExpiresAt && new Date(user.vipExpiresAt) > now) {
      newExpiresAt = addDays(new Date(user.vipExpiresAt), purchase.vipPackage.durationDays);
    } else {
      newExpiresAt = addDays(now, purchase.vipPackage.durationDays);
    }

    await prisma.user.update({
      where: { id: purchase.userId },
      data: {
        isVip: true,
        vipExpiresAt: newExpiresAt,
      },
    });

    await prisma.streak.update({
      where: { userId: purchase.userId },
      data: { streakProtected: true },
    });
  }
}

router.post("/webhook/kaspi", async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const validation = kaspiWebhookSchema.safeParse(body);

    if (!validation.success) {
      console.error("Invalid webhook data:", validation.error);
      return errorResponse(res, "Invalid webhook data");
    }

    const data = validation.data;

    // Verify signature
    const isValid = verifyKaspiSignature(data);
    if (!isValid) {
      console.error("Invalid Kaspi signature");
      return errorResponse(res, "Invalid signature", 403);
    }

    // Find transaction
    const transaction = await prisma.paymentTransaction.findUnique({
      where: { id: data.order_id },
      include: {
        purchase: {
          include: {
            bundle: true,
            vipPackage: true,
          },
        },
      },
    });

    if (!transaction) {
      console.error("Transaction not found:", data.order_id);
      return errorResponse(res, "Transaction not found");
    }

    // Update transaction
    const txUpdateData: Record<string, unknown> = {
      providerTxId: data.txn_id,
      status: data.status === "success" ? "completed" : data.status === "failed" ? "failed" : "processing",
    };

    if (data.status === "success") {
      txUpdateData.completedAt = new Date();
    } else if (data.status === "failed") {
      txUpdateData.errorMessage = "Payment failed from Kaspi";
    }

    await prisma.paymentTransaction.update({
      where: { id: transaction.id },
      data: txUpdateData,
    });

    // If payment successful, activate purchase
    if (data.status === "success" && transaction.purchase) {
      await handleSuccessfulPayment(transaction.purchase);
    }

    return successResponse(res, {
      message: "Webhook processed",
      status: data.status,
    });
  } catch (error) {
    console.error("Kaspi webhook error:", error);
    return errorResponse(res, "Webhook processing error");
  }
});

// ==================== GET /webhook/kaspi ====================

router.get("/webhook/kaspi", async (req: Request, res: Response) => {
  return successResponse(res, {
    message: "Kaspi Pay webhook endpoint is active",
  });
});

export default router;
