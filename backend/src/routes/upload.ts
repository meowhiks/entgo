import { Router, Request, Response } from "express";
import { mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";
import multer from "multer";
import prisma from "../lib/prisma";
import { getCurrentUser } from "../middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "../lib/api-response";
import { generateId } from "../lib/utils";

const router = Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/svg+xml"];
    if (!allowedTypes.includes(file.mimetype)) {
      cb(new Error("Недопустимый тип файла. Разрешены: JPG, PNG, WebP, SVG"));
      return;
    }
    cb(null, true);
  },
});

// ==================== POST / ====================

router.post("/", upload.single("file"), async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return unauthorizedResponse(res, "Необходима авторизация");
    }

    const file = req.file;
    const category = (req.body.category as string) || "question_image";

    if (!file) {
      return errorResponse(res, "Файл не найден");
    }

    // Generate unique filename
    const fileExtension = file.originalname.split(".").pop();
    const uniqueId = generateId();
    const fileName = `${uniqueId}.${fileExtension}`;

    // Create upload directory if not exists
    const uploadDir = join(process.cwd(), "public", "uploads", category);
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Save file
    const filePath = join(uploadDir, fileName);
    const { writeFile } = await import("fs/promises");
    await writeFile(filePath, file.buffer);

    // File URL
    const fileUrl = `/uploads/${category}/${fileName}`;

    // Save to database
    const fileRecord = await prisma.fileUpload.create({
      data: {
        fileName: file.originalname,
        fileKey: uniqueId,
        fileUrl,
        fileType: file.mimetype,
        fileSize: file.size,
        category,
        uploadedBy: user.id,
      },
    });

    return successResponse(res, {
      file: {
        id: fileRecord.id,
        fileName: fileRecord.fileName,
        fileUrl: fileRecord.fileUrl,
        fileType: fileRecord.fileType,
        fileSize: fileRecord.fileSize,
      },
      message: "Файл успешно загружен",
    }, 201);
  } catch (error) {
    console.error("Upload error:", error);
    return serverErrorResponse(res, "Ошибка загрузки файла");
  }
});

// ==================== GET / ====================

router.get("/", async (req: Request, res: Response) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return unauthorizedResponse(res, "Необходима авторизация");
    }

    const category = req.query.category as string | undefined;
    const limit = parseInt((req.query.limit as string) || "50");

    const where: Record<string, unknown> = {};
    if (category) where.category = category;

    const files = await prisma.fileUpload.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        fileName: true,
        fileUrl: true,
        fileType: true,
        fileSize: true,
        category: true,
        createdAt: true,
      },
    });

    return successResponse(res, { files });
  } catch (error) {
    console.error("Get files error:", error);
    return serverErrorResponse(res, "Ошибка получения файлов");
  }
});

export default router;
