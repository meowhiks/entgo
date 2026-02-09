import prisma from "@/lib/prisma";
import { successResponse, serverErrorResponse } from "@/lib/api-response";

export async function GET() {
  try {
    const subjects = await prisma.subject.findMany({
      orderBy: { order: "asc" },
      include: {
        topics: {
          orderBy: { order: "asc" },
        },
        _count: {
          select: { questions: true },
        },
      },
    });

    const combinations = await prisma.subjectCombination.findMany({
      include: {
        subjects: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    return successResponse({
      subjects,
      combinations,
    });
  } catch (error) {
    console.error("Get subjects error:", error);
    return serverErrorResponse("Ошибка при получении предметов");
  }
}
