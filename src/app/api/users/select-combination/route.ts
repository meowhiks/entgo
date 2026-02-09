import { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/api-response";

const selectCombinationSchema = z.object({
  combinationId: z.string().min(1, "ID комбинации обязателен"),
});

/**
 * POST /api/users/select-combination
 * Select subject combination for user
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return unauthorizedResponse("Необходимо авторизоваться");
    }

    const body = await request.json();
    const validation = selectCombinationSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(validation.error.issues[0].message);
    }

    const { combinationId } = validation.data;

    // Check if combination exists
    const combination = await prisma.subjectCombination.findUnique({
      where: { id: combinationId },
      include: {
        subjects: {
          select: {
            id: true,
            code: true,
            name: true,
            nameKz: true,
          },
        },
      },
    });

    if (!combination) {
      return errorResponse("Комбинация предметов не найдена");
    }

    // Update user's selected combination
    await prisma.user.update({
      where: { id: user.id },
      data: {
        selectedCombinationId: combinationId,
      },
    });

    return successResponse({
      message: "Комбинация предметов успешно выбрана",
      combination: {
        id: combination.id,
        name: combination.name,
        code: combination.code,
        isCreative: combination.isCreative,
        maxScore: combination.maxScore,
        totalQuestions: combination.totalQuestions,
        timeMinutes: combination.timeMinutes,
        subjects: combination.subjects,
      },
    });
  } catch (error) {
    console.error("Select combination error:", error);
    return serverErrorResponse("Ошибка при выборе комбинации");
  }
}

/**
 * GET /api/users/select-combination
 * Get user's selected combination
 */
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return unauthorizedResponse("Необходимо авторизоваться");
    }

    if (!user.selectedCombinationId) {
      return successResponse({
        selected: false,
        combination: null,
      });
    }

    const combination = await prisma.subjectCombination.findUnique({
      where: { id: user.selectedCombinationId },
      include: {
        subjects: {
          select: {
            id: true,
            code: true,
            name: true,
            nameKz: true,
          },
        },
      },
    });

    return successResponse({
      selected: true,
      combination: combination
        ? {
            id: combination.id,
            name: combination.name,
            code: combination.code,
            isCreative: combination.isCreative,
            maxScore: combination.maxScore,
            totalQuestions: combination.totalQuestions,
            timeMinutes: combination.timeMinutes,
            subjects: combination.subjects,
          }
        : null,
    });
  } catch (error) {
    console.error("Get combination error:", error);
    return serverErrorResponse("Ошибка при получении комбинации");
  }
}
