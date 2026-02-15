import { Router, Request, Response } from "express";
import prisma from "../lib/prisma";
import { getCurrentUser } from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
} from "../lib/api-response";
import { isVipActive } from "../lib/utils";

const router = Router();

// ==================== GET /content ====================

router.get("/content", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return unauthorizedResponse(res, "Необходима авторизация");
    }

    // Check VIP status
    if (!isVipActive(user)) {
      return errorResponse(res, "Доступно только для VIP пользователей", 403);
    }

    const subjectId = req.query.subjectId as string | undefined;
    const type = req.query.type as string | undefined;
    const limit = parseInt((req.query.limit as string) || "50");

    // Build where clause
    const where: {
      subjectId?: string;
      type?: string;
    } = {};

    if (subjectId) {
      where.subjectId = subjectId;
    }

    if (type && ["date", "term", "fact"].includes(type)) {
      where.type = type;
    }

    // Get VIP content
    const content = await prisma.vipContent.findMany({
      where,
      orderBy: [{ importance: "desc" }, { createdAt: "desc" }],
      take: limit,
      include: {
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    // Group by type
    const grouped = {
      dates: content.filter((c) => c.type === "date"),
      terms: content.filter((c) => c.type === "term"),
      facts: content.filter((c) => c.type === "fact"),
    };

    return successResponse(res, {
      items: content.map((c) => ({
        id: c.id,
        type: c.type,
        title: c.title,
        content: c.content,
        importance: c.importance,
        subject: c.subject,
      })),
      grouped: {
        dates: grouped.dates.length,
        terms: grouped.terms.length,
        facts: grouped.facts.length,
      },
    });
  } catch (error) {
    console.error("Error fetching VIP content:", error);
    return errorResponse(res, "Ошибка загрузки контента");
  }
});

export default router;
