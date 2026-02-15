/**
 * Advanced PDF Generator with Puppeteer
 * Real PDF generation and cloud upload
 */

import puppeteer from "puppeteer";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";
import { preparePdfReportData, generatePdfHtml } from "./pdf-generator";

/**
 * Generate PDF from HTML using Puppeteer
 */
export async function generatePdfBuffer(htmlContent: string): Promise<Buffer> {
  let browser;
  try {
    // Launch browser
    browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();

    // Set content
    await page.setContent(htmlContent, {
      waitUntil: "networkidle0",
    });

    // Generate PDF
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "20px",
        bottom: "20px",
        left: "20px",
        right: "20px",
      },
    });

    return Buffer.from(pdfBuffer);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Generate and save PDF report
 */
export async function generateAndSavePdfReport(attemptId: string): Promise<{
  fileName: string;
  filePath: string;
  fileSize: number;
}> {
  // Prepare data
  const reportData = await preparePdfReportData(attemptId);
  const htmlContent = generatePdfHtml(reportData);

  // Generate PDF
  const pdfBuffer = await generatePdfBuffer(htmlContent);

  // Create directory
  const uploadDir = join(process.cwd(), "public", "reports");
  if (!existsSync(uploadDir)) {
    await mkdir(uploadDir, { recursive: true });
  }

  // Save file
  const fileName = `ENTgo_Report_${attemptId.substring(0, 8)}_${Date.now()}.pdf`;
  const filePath = join(uploadDir, fileName);
  await writeFile(filePath, pdfBuffer);

  return {
    fileName,
    filePath: `/reports/${fileName}`,
    fileSize: pdfBuffer.length,
  };
}

/**
 * Upload PDF to cloud storage (S3, etc.)
 * TODO: Implement actual cloud upload
 */
export async function uploadPdfToCloud(
  buffer: Buffer,
  fileName: string
): Promise<string> {
  // For now, save locally
  // In production, upload to S3/CloudFlare R2/etc.

  const uploadDir = join(process.cwd(), "public", "reports");
  if (!existsSync(uploadDir)) {
    await mkdir(uploadDir, { recursive: true });
  }

  const filePath = join(uploadDir, fileName);
  await writeFile(filePath, buffer);

  // Return public URL
  return `/reports/${fileName}`;
}

/**
 * AWS S3 upload example (commented out)
 */
/*
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

export async function uploadToS3(
  buffer: Buffer,
  fileName: string
): Promise<string> {
  const s3Client = new S3Client({
    region: process.env.AWS_REGION || "us-east-1",
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
  });

  const command = new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET!,
    Key: `reports/${fileName}`,
    Body: buffer,
    ContentType: "application/pdf",
  });

  await s3Client.send(command);

  const url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/reports/${fileName}`;
  return url;
}
*/
