import { Router, Request, Response } from "express";
import prisma from "../lib/prisma";
import { successResponse, serverErrorResponse } from "../lib/api-response";

const router = Router();

// ==================== GET / ====================

router.get("/", async (req: Request, res: Response) => {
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

    return successResponse(res, {
      subjects,
      combinations,
    });
  } catch (error) {
    console.error("Get subjects error:", error);
    return serverErrorResponse(res, "Ошибка при получении предметов");
  }
});

export default router;
