import { NextRequest } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { generateToken, setAuthCookie } from "@/lib/auth";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";

const telegramAuthSchema = z.object({
  id: z.number(),
  first_name: z.string(),
  last_name: z.string().optional(),
  username: z.string().optional(),
  photo_url: z.string().optional(),
  auth_date: z.number(),
  hash: z.string(),
});

/**
 * POST /api/auth/telegram
 * Authenticate user via Telegram
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = telegramAuthSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse("Неверные данные от Telegram");
    }

    const data = validation.data;

    // Verify Telegram data
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken) {
      return serverErrorResponse("Telegram Bot не настроен");
    }

    const isValid = verifyTelegramAuth(data, botToken);
    if (!isValid) {
      return errorResponse("Неверная подпись Telegram");
    }

    // Check if auth_date is not too old (max 1 day)
    const authDate = new Date(data.auth_date * 1000);
    const now = new Date();
    const dayInMs = 24 * 60 * 60 * 1000;
    if (now.getTime() - authDate.getTime() > dayInMs) {
      return errorResponse("Данные авторизации устарели");
    }

    const telegramId = data.id.toString();

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { telegramId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        isVip: true,
        vipExpiresAt: true,
        createdAt: true,
      },
    });

    if (!user) {
      // Create new user
      const name = [data.first_name, data.last_name].filter(Boolean).join(" ");

      user = await prisma.user.create({
        data: {
          name,
          telegramId,
          telegramUsername: data.username,
          avatar: data.photo_url,
          streak: {
            create: {
              currentStreak: 0,
              maxStreak: 0,
            },
          },
        },
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          isVip: true,
          vipExpiresAt: true,
          createdAt: true,
        },
      });
    } else {
      // Update avatar and username if changed
      await prisma.user.update({
        where: { id: user.id },
        data: {
          telegramUsername: data.username,
          avatar: data.photo_url,
        },
      });
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email || `telegram_${telegramId}@entgo.kz`
    });

    // Set cookie
    await setAuthCookie(token);

    return successResponse({
      user,
      token,
      isNewUser: !user.email, // New user if no email set
    }, 200);
  } catch (error) {
    console.error("Telegram auth error:", error);
    return serverErrorResponse("Ошибка при авторизации через Telegram");
  }
}

/**
 * Verify Telegram authentication data
 * https://core.telegram.org/widgets/login#checking-authorization
 */
function verifyTelegramAuth(
  data: z.infer<typeof telegramAuthSchema>,
  botToken: string
): boolean {
  const { hash, ...dataWithoutHash } = data;

  // Create data check string
  const dataCheckArr = Object.keys(dataWithoutHash)
    .sort()
    .map((key) => `${key}=${(dataWithoutHash as Record<string, unknown>)[key]}`);
  const dataCheckString = dataCheckArr.join("\n");

  // Create secret key
  const secretKey = crypto.createHash("sha256").update(botToken).digest();

  // Create hash
  const calculatedHash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  return calculatedHash === hash;
}
