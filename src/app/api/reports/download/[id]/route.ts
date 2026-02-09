import { NextRequest } from "next/server";
import { readFile } from "fs/promises";
import { join } from "path";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  errorResponse,
  notFoundResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { isVipActive } from "@/lib/utils";

/**
 * GET /api/reports/download/[id]
 * Download PDF report
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorizedResponse("Необходима авторизация");
    }

    if (!isVipActive(user)) {
      return errorResponse("PDF отчёты доступны только для VIP пользователей", 403);
    }

    const { id } = await params;

    // Find report by attempt ID
    const report = await prisma.pdfReport.findUnique({
      where: { attemptId: id },
      include: {
        attempt: {
          select: {
            userId: true,
          },
        },
      },
    });

    if (!report) {
      return notFoundResponse("Отчёт не найден");
    }

    if (report.attempt.userId !== user.id) {
      return errorResponse("Нет доступа к этому отчёту", 403);
    }

    // Read file
    const filePath = join(process.cwd(), "public", report.fileUrl);
    const fileBuffer = await readFile(filePath);

    // Return PDF
    return new Response(fileBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${report.fileName}"`,
        "Content-Length": fileBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Download PDF error:", error);
    return errorResponse("Ошибка скачивания отчёта");
  }
}
