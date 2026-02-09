import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { addDays } from "@/lib/utils";
import crypto from "crypto";

const kaspiWebhookSchema = z.object({
  txn_id: z.string(), // Transaction ID from Kaspi
  order_id: z.string(), // Our payment transaction ID
  amount: z.number(),
  status: z.enum(["success", "failed", "pending"]),
  signature: z.string(), // Signature for verification
  timestamp: z.string(),
});

/**
 * POST /api/payments/webhook/kaspi
 * Webhook from Kaspi Pay
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = kaspiWebhookSchema.safeParse(body);

    if (!validation.success) {
      console.error("Invalid webhook data:", validation.error);
      return errorResponse("Invalid webhook data");
    }

    const data = validation.data;

    // Verify signature
    const isValid = verifyKaspiSignature(data);
    if (!isValid) {
      console.error("Invalid Kaspi signature");
      return errorResponse("Invalid signature", 403);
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
      return errorResponse("Transaction not found");
    }

    // Update transaction
    const updateData: Record<string, unknown> = {
      providerTxId: data.txn_id,
      status: data.status === "success" ? "completed" : data.status === "failed" ? "failed" : "processing",
    };

    if (data.status === "success") {
      updateData.completedAt = new Date();
    } else if (data.status === "failed") {
      updateData.errorMessage = "Payment failed from Kaspi";
    }

    await prisma.paymentTransaction.update({
      where: { id: transaction.id },
      data: updateData,
    });

    // If payment successful, activate purchase
    if (data.status === "success" && transaction.purchase) {
      await handleSuccessfulPayment(transaction.purchase);
    }

    return successResponse({
      message: "Webhook processed",
      status: data.status,
    });
  } catch (error) {
    console.error("Kaspi webhook error:", error);
    return errorResponse("Webhook processing error");
  }
}

/**
 * Verify Kaspi Pay signature
 */
function verifyKaspiSignature(data: z.infer<typeof kaspiWebhookSchema>): boolean {
  const secretKey = process.env.KASPI_SECRET_KEY;
  if (!secretKey) {
    console.error("KASPI_SECRET_KEY not configured");
    return false;
  }

  // Create signature string
  const signatureString = `${data.txn_id}:${data.order_id}:${data.amount}:${data.status}:${data.timestamp}`;

  // Calculate signature
  const calculatedSignature = crypto
    .createHmac("sha256", secretKey)
    .update(signatureString)
    .digest("hex");

  return calculatedSignature === data.signature;
}

/**
 * Handle successful payment
 */
async function handleSuccessfulPayment(purchase: {
  id: string;
  userId: string;
  type: string;
  bundleId: string | null;
  vipPackageId: string | null;
  bundle: { testsCount: number } | null;
  vipPackage: { durationDays: number } | null;
}) {
  // Update purchase status
  const updateData: Record<string, unknown> = { status: "completed" };

  if (purchase.type === "bundle" && purchase.bundle) {
    // Add tests to user
    updateData.testsRemaining = purchase.bundle.testsCount;
  }

  await prisma.purchase.update({
    where: { id: purchase.id },
    data: updateData,
  });

  // Activate VIP if needed
  if (purchase.type === "vip_subscription" && purchase.vipPackage) {
    const user = await prisma.user.findUnique({
      where: { id: purchase.userId },
      select: { isVip: true, vipExpiresAt: true },
    });

    if (!user) return;

    const now = new Date();
    let newExpiresAt: Date;

    if (user.isVip && user.vipExpiresAt && new Date(user.vipExpiresAt) > now) {
      // Extend existing subscription
      newExpiresAt = addDays(new Date(user.vipExpiresAt), purchase.vipPackage.durationDays);
    } else {
      // New subscription
      newExpiresAt = addDays(now, purchase.vipPackage.durationDays);
    }

    await prisma.user.update({
      where: { id: purchase.userId },
      data: {
        isVip: true,
        vipExpiresAt: newExpiresAt,
      },
    });

    // Activate streak protection
    await prisma.streak.update({
      where: { userId: purchase.userId },
      data: { streakProtected: true },
    });
  }
}

/**
 * GET /api/payments/webhook/kaspi
 * Health check
 */
export async function GET() {
  return successResponse({
    message: "Kaspi Pay webhook endpoint is active",
  });
}
