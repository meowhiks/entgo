import { Router, Request, Response } from "express";
import { z } from "zod";
import crypto from "crypto";
import prisma from "../lib/prisma";
import {
  getCurrentUser,
  setAuthCookie,
  clearAuthCookie,
  hashPassword,
  verifyPassword,
  generateToken,
} from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "../lib/api-response";

const router = Router();

// ==================== POST /login ====================

const loginSchema = z.object({
  email: z.string().email("Неверный формат email"),
  password: z.string().min(1, "Введите пароль"),
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const validation = loginSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, validation.error.issues[0].message);
    }

    const { email, password } = validation.data;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        streak: true,
        selectedCombination: true,
      },
    });

    if (!user || !user.password) {
      return errorResponse(res, "Неверный email или пароль", 401);
    }

    // Verify password
    const isValid = await verifyPassword(password, user.password);

    if (!isValid) {
      return errorResponse(res, "Неверный email или пароль", 401);
    }

    // Generate token
    const token = generateToken({ userId: user.id, email: user.email! });

    // Set cookie
    setAuthCookie(res, token);

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;

    return successResponse(res, {
      user: userWithoutPassword,
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    return serverErrorResponse(res, "Ошибка при входе");
  }
});

// ==================== POST /register ====================

const registerSchema = z.object({
  name: z.string().min(2, "Имя должно содержать минимум 2 символа"),
  email: z.string().email("Неверный формат email"),
  password: z.string().min(8, "Пароль должен содержать минимум 8 символов"),
});

router.post("/register", async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, validation.error.issues[0].message);
    }

    const { name, email, password } = validation.data;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return errorResponse(res, "Пользователь с таким email уже существует");
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        streak: {
          create: {
            currentStreak: 0,
            maxStreak: 0,
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        isVip: true,
        createdAt: true,
      },
    });

    // Generate token
    const token = generateToken({ userId: user.id, email: user.email });

    // Set cookie
    setAuthCookie(res, token);

    return successResponse(res, {
      user,
      token,
    }, 201);
  } catch (error) {
    console.error("Registration error:", error);
    return serverErrorResponse(res, "Ошибка при регистрации");
  }
});

// ==================== POST /logout ====================

router.post("/logout", async (req: Request, res: Response) => {
  try {
    clearAuthCookie(res);
    return successResponse(res, { message: "Вы успешно вышли из системы" });
  } catch (error) {
    console.error("Logout error:", error);
    return serverErrorResponse(res, "Ошибка при выходе");
  }
});

// ==================== GET /me ====================

router.get("/me", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);

    if (!user) {
      return unauthorizedResponse(res, "Необходимо авторизоваться");
    }

    return successResponse(res, { user });
  } catch (error) {
    console.error("Get user error:", error);
    return serverErrorResponse(res, "Ошибка при получении данных пользователя");
  }
});

// ==================== POST /telegram ====================

const telegramAuthSchema = z.object({
  id: z.number(),
  first_name: z.string(),
  last_name: z.string().optional(),
  username: z.string().optional(),
  photo_url: z.string().optional(),
  auth_date: z.number(),
  hash: z.string(),
});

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

router.post("/telegram", async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const validation = telegramAuthSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, "Неверные данные от Telegram");
    }

    const data = validation.data;

    // Verify Telegram data
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken) {
      return serverErrorResponse(res, "Telegram Bot не настроен");
    }

    const isValid = verifyTelegramAuth(data, botToken);
    if (!isValid) {
      return errorResponse(res, "Неверная подпись Telegram");
    }

    // Check if auth_date is not too old (max 1 day)
    const authDate = new Date(data.auth_date * 1000);
    const now = new Date();
    const dayInMs = 24 * 60 * 60 * 1000;
    if (now.getTime() - authDate.getTime() > dayInMs) {
      return errorResponse(res, "Данные авторизации устарели");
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
      email: user.email || `telegram_${telegramId}@entgo.kz`,
    });

    // Set cookie
    setAuthCookie(res, token);

    return successResponse(res, {
      user,
      token,
      isNewUser: !user.email,
    }, 200);
  } catch (error) {
    console.error("Telegram auth error:", error);
    return serverErrorResponse(res, "Ошибка при авторизации через Telegram");
  }
});

export default router;
