import { NextRequest } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { generateId } from "@/lib/utils";

/**
 * POST /api/upload
 * Upload image file
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorizedResponse("Необходима авторизация");
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const category = (formData.get("category") as string) || "question_image";

    if (!file) {
      return errorResponse("Файл не найден");
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/svg+xml"];
    if (!allowedTypes.includes(file.type)) {
      return errorResponse("Недопустимый тип файла. Разрешены: JPG, PNG, WebP, SVG");
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return errorResponse("Размер файла превышает 5MB");
    }

    // Generate unique filename
    const fileExtension = file.name.split(".").pop();
    const uniqueId = generateId();
    const fileName = `${uniqueId}.${fileExtension}`;

    // Create upload directory if not exists
    const uploadDir = join(process.cwd(), "public", "uploads", category);
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Save file
    const filePath = join(uploadDir, fileName);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // File URL
    const fileUrl = `/uploads/${category}/${fileName}`;

    // Save to database
    const fileRecord = await prisma.fileUpload.create({
      data: {
        fileName: file.name,
        fileKey: uniqueId,
        fileUrl,
        fileType: file.type,
        fileSize: file.size,
        category,
        uploadedBy: user.id,
      },
    });

    return successResponse({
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
    return serverErrorResponse("Ошибка загрузки файла");
  }
}

/**
 * GET /api/upload
 * Get uploaded files
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return unauthorizedResponse("Необходима авторизация");
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const limit = parseInt(searchParams.get("limit") || "50");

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

    return successResponse({ files });
  } catch (error) {
    console.error("Get files error:", error);
    return serverErrorResponse("Ошибка получения файлов");
  }
}
