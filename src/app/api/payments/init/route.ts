import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { generateId } from "@/lib/utils";

const initPaymentSchema = z.object({
  type: z.enum(["bundle", "vip"]),
  packageId: z.string(),
});

/**
 * POST /api/payments/init
 * Initialize payment (Kaspi Pay)
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorizedResponse("Необходима авторизация");
    }

    const body = await request.json();
    const validation = initPaymentSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message);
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
        return errorResponse("Пакет не найден или недоступен");
      }

      amount = bundle.price;
      packageName = bundle.name;
      bundleId = bundle.id;
    } else {
      const vipPackage = await prisma.vipPackage.findUnique({
        where: { id: packageId },
      });

      if (!vipPackage || !vipPackage.isActive) {
        return errorResponse("VIP пакет не найден или недоступен");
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
    // В реальном приложении здесь будет API запрос к Kaspi Pay
    const kaspiPayUrl = generateKaspiPayUrl({
      txId: transaction.id,
      amount,
      description: `ENTgo - ${packageName}`,
      phone: user.phone,
    });

    return successResponse({
      paymentId: transaction.id,
      purchaseId: purchase.id,
      amount,
      currency: "KZT",
      packageName,
      kaspiPayUrl,
      qrCodeData: kaspiPayUrl, // Для генерации QR на фронте
      status: "pending",
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 минут
    }, 201);
  } catch (error) {
    console.error("Init payment error:", error);
    return serverErrorResponse("Ошибка инициализации платежа");
  }
}

/**
 * Generate Kaspi Pay URL
 * В продакшене здесь будет настоящий API запрос к Kaspi
 */
function generateKaspiPayUrl(params: {
  txId: string;
  amount: number;
  description: string;
  phone?: string | null;
}): string {
  // Пример URL для Kaspi Pay (реальный формат может отличаться)
  const baseUrl = process.env.KASPI_PAY_URL || "https://kaspi.kz/pay";
  const merchantId = process.env.KASPI_MERCHANT_ID || "demo";

  const queryParams = new URLSearchParams({
    merchant: merchantId,
    amount: params.amount.toString(),
    order_id: params.txId,
    description: params.description,
    callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/payments/webhook/kaspi`,
  });

  if (params.phone) {
    queryParams.append("phone", params.phone);
  }

  return `${baseUrl}?${queryParams.toString()}`;
}
