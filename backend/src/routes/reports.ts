import { Router, Request, Response } from "express";
import { z } from "zod";
import { readFile } from "fs/promises";
import { join } from "path";
import prisma from "../lib/prisma";
import { getCurrentUser } from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  unauthorizedResponse,
} from "../lib/api-response";
import { isVipActive } from "../lib/utils";
import { preparePdfReportData, generatePdfHtml, savePdfReport } from "../lib/pdf-generator";

const router = Router();

// ==================== POST /pdf ====================

const generatePdfSchema = z.object({
  attemptId: z.string().min(1),
});

router.post("/pdf", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return unauthorizedResponse(res, "Необходима авторизация");
    }

    // Check VIP status
    if (!isVipActive(user)) {
      return errorResponse(res, "PDF отчёты доступны только для VIP пользователей", 403);
    }

    const body = req.body;
    const validation = generatePdfSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(res, "Не указан ID попытки");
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
      return notFoundResponse(res, "Попытка не найдена");
    }

    if (attempt.userId !== user.id) {
      return unauthorizedResponse(res, "Нет доступа к этой попытке");
    }

    if (attempt.status !== "completed") {
      return errorResponse(res, "Тест не завершён");
    }

    // Check if PDF already exists
    const existingReport = await prisma.pdfReport.findUnique({
      where: { attemptId },
    });

    if (existingReport) {
      return successResponse(res, {
        reportId: existingReport.id,
        downloadUrl: existingReport.fileUrl,
        fileName: existingReport.fileName,
        message: "PDF отчёт уже существует",
      });
    }

    // Generate PDF data
    const reportData = await preparePdfReportData(attemptId);
    const htmlContent = generatePdfHtml(reportData);

    const fileName = `ENTgo_Report_${attemptId.substring(0, 8)}_${Date.now()}.pdf`;
    const fileUrl = `/api/reports/download/${attemptId}`;

    // Save report record
    const reportId = await savePdfReport(
      user.id,
      attemptId,
      fileUrl,
      fileName,
      htmlContent.length
    );

    return successResponse(res, {
      reportId,
      downloadUrl: fileUrl,
      fileName,
      message: "PDF отчёт успешно сгенерирован",
      htmlContent,
    });
  } catch (error) {
    console.error("Error generating PDF report:", error);
    return errorResponse(
      res,
      error instanceof Error ? error.message : "Ошибка генерации отчёта"
    );
  }
});

// ==================== GET /pdf ====================

router.get("/pdf", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return unauthorizedResponse(res, "Необходима авторизация");
    }

    if (!isVipActive(user)) {
      return errorResponse(res, "PDF отчёты доступны только для VIP пользователей", 403);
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

    return successResponse(res, {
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
    return errorResponse(res, "Ошибка загрузки отчётов");
  }
});

// ==================== GET /download/:id ====================

router.get("/download/:id", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return unauthorizedResponse(res, "Необходима авторизация");
    }

    if (!isVipActive(user)) {
      return errorResponse(res, "PDF отчёты доступны только для VIP пользователей", 403);
    }

    const { id } = req.params;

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
      return notFoundResponse(res, "Отчёт не найден");
    }

    if (report.attempt.userId !== user.id) {
      return errorResponse(res, "Нет доступа к этому отчёту", 403);
    }

    // Read file
    const filePath = join(process.cwd(), "public", report.fileUrl);
    const fileBuffer = await readFile(filePath);

    // Return PDF
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${report.fileName}"`);
    res.setHeader("Content-Length", fileBuffer.length.toString());
    return res.send(fileBuffer);
  } catch (error) {
    console.error("Download PDF error:", error);
    return errorResponse(res, "Ошибка скачивания отчёта");
  }
});

export default router;
