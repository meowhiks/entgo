import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * GET /api/admin/users
 * Get all users with pagination and filters
 */
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const search = searchParams.get("search");
    const role = searchParams.get("role");
    const isVip = searchParams.get("isVip");

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { telegramUsername: { contains: search } },
      ];
    }

    if (role) where.role = role;
    if (isVip === "true") where.isVip = true;
    if (isVip === "false") where.isVip = false;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          role: true,
          isVip: true,
          vipExpiresAt: true,
          telegramId: true,
          telegramUsername: true,
          phone: true,
          isActive: true,
          createdAt: true,
          selectedCombination: {
            select: { name: true },
          },
          _count: {
            select: {
              testAttempts: true,
              purchases: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return successResponse({
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "Unauthorized") {
        return unauthorizedResponse("Необходима авторизация");
      }
      if (error.message.startsWith("Forbidden")) {
        return errorResponse("Доступ запрещен", 403);
      }
    }
    console.error("Get users error:", error);
    return serverErrorResponse("Ошибка получения пользователей");
  }
}

const updateUserSchema = z.object({
  userId: z.string(),
  role: z.enum(["user", "admin", "moderator"]).optional(),
  isActive: z.boolean().optional(),
  isVip: z.boolean().optional(),
  vipExpiresAt: z.string().datetime().optional().nullable(),
});

/**
 * PUT /api/admin/users
 * Update user
 */
export async function PUT(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    const body = await request.json();
    const validation = updateUserSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message);
    }

    const data = validation.data;

    const updateData: Record<string, unknown> = {};
    if (data.role) updateData.role = data.role;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.isVip !== undefined) updateData.isVip = data.isVip;
    if (data.vipExpiresAt !== undefined) {
      updateData.vipExpiresAt = data.vipExpiresAt ? new Date(data.vipExpiresAt) : null;
    }

    const user = await prisma.user.update({
      where: { id: data.userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isVip: true,
        vipExpiresAt: true,
        isActive: true,
      },
    });

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: admin.id,
        action: "update",
        entity: "user",
        entityId: data.userId,
        details: JSON.stringify(updateData),
      },
    });

    return successResponse({
      user,
      message: "Пользователь успешно обновлен",
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "Unauthorized") {
        return unauthorizedResponse("Необходима авторизация");
      }
      if (error.message.startsWith("Forbidden")) {
        return errorResponse("Доступ запрещен", 403);
      }
    }
    console.error("Update user error:", error);
    return serverErrorResponse("Ошибка обновления пользователя");
  }
}
