import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * GET /api/payments/status?paymentId=xxx
 * Check payment status
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorizedResponse("Необходима авторизация");
    }

    const { searchParams } = new URL(request.url);
    const paymentId = searchParams.get("paymentId");

    if (!paymentId) {
      return errorResponse("ID платежа обязателен");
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
      return errorResponse("Платеж не найден");
    }

    if (transaction.userId !== user.id) {
      return errorResponse("Нет доступа к этому платежу", 403);
    }

    return successResponse({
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
    return serverErrorResponse("Ошибка получения статуса платежа");
  }
}
