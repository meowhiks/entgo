import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  notFoundResponse,
} from "@/lib/api-response";
import { isVipActive } from "@/lib/utils";
import { preparePdfReportData, generatePdfHtml, savePdfReport } from "@/lib/pdf-generator";

const generatePdfSchema = z.object({
  attemptId: z.string().min(1),
});

/**
 * POST /api/reports/pdf
 * Generate PDF report for a test attempt (VIP only)
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorizedResponse("Необходима авторизация");
    }

    // Check VIP status
    if (!isVipActive(user)) {
      return errorResponse("PDF отчёты доступны только для VIP пользователей", 403);
    }

    const body = await request.json();
    const validation = generatePdfSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse("Не указан ID попытки");
    }

    const { attemptId } = validation.data;

    // Check if attempt exists and belongs to user
    const attempt = await prisma.testAttempt.findUnique({
      where: { id: attemptId },
      select: {
        id: true,
        userId: true,
        status: true,
      },
    });

    if (!attempt) {
      return notFoundResponse("Попытка не найдена");
    }

    if (attempt.userId !== user.id) {
      return unauthorizedResponse("Нет доступа к этой попытке");
    }

    if (attempt.status !== "completed") {
      return errorResponse("Тест не завершён");
    }

    // Check if PDF already exists
    const existingReport = await prisma.pdfReport.findUnique({
      where: { attemptId },
    });

    if (existingReport) {
      return successResponse({
        reportId: existingReport.id,
        downloadUrl: existingReport.fileUrl,
        fileName: existingReport.fileName,
        message: "PDF отчёт уже существует",
      });
    }

    // Generate PDF data
    const reportData = await preparePdfReportData(attemptId);
    const htmlContent = generatePdfHtml(reportData);

    // In production, you would:
    // 1. Use a service like Puppeteer, wkhtmltopdf, or a PDF API to convert HTML to PDF
    // 2. Upload the PDF to cloud storage (S3, etc.)
    // 3. Return the download URL

    // For now, we'll save the HTML and return a mock URL
    // TODO: Implement actual PDF generation and upload

    const fileName = `ENTgo_Report_${attemptId.substring(0, 8)}_${Date.now()}.pdf`;
    const fileUrl = `/api/reports/download/${attemptId}`; // Mock URL

    // Save report record
    const reportId = await savePdfReport(
      user.id,
      attemptId,
      fileUrl,
      fileName,
      htmlContent.length
    );

    return successResponse({
      reportId,
      downloadUrl: fileUrl,
      fileName,
      message: "PDF отчёт успешно сгенерирован",
      // Include HTML for client-side rendering/download
      htmlContent,
    });
  } catch (error) {
    console.error("Error generating PDF report:", error);
    return errorResponse(
      error instanceof Error ? error.message : "Ошибка генерации отчёта"
    );
  }
}

/**
 * GET /api/reports/pdf
 * Get list of user's PDF reports
 */
export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorizedResponse("Необходима авторизация");
    }

    if (!isVipActive(user)) {
      return errorResponse("PDF отчёты доступны только для VIP пользователей", 403);
    }

    const reports = await prisma.pdfReport.findMany({
      where: { userId: user.id },
      orderBy: { generatedAt: "desc" },
      include: {
        attempt: {
          include: {
            test: {
              select: {
                title: true,
              },
            },
          },
        },
      },
    });

    return successResponse({
      reports: reports.map((r) => ({
        id: r.id,
        attemptId: r.attemptId,
        testTitle: r.attempt.test.title,
        fileName: r.fileName,
        downloadUrl: r.fileUrl,
        generatedAt: r.generatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Error fetching PDF reports:", error);
    return errorResponse("Ошибка загрузки отчётов");
  }
}
