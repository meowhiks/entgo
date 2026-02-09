import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { isVipActive } from "@/lib/utils";

/**
 * GET /api/vip/content
 * Get VIP content (dates, terms, facts) for a subject
 */
export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorizedResponse("Необходима авторизация");
    }

    // Check VIP status
    if (!isVipActive(user)) {
      return errorResponse("Доступно только для VIP пользователей", 403);
    }

    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get("subjectId");
    const type = searchParams.get("type"); // "date", "term", "fact", or null for all
    const limit = parseInt(searchParams.get("limit") || "50");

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

    return successResponse({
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
    return errorResponse("Ошибка загрузки контента");
  }
}
