import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";

/**
 * GET /api/packages
 * Get available test bundles and VIP packages
 */
export async function GET() {
  try {
    // Get active test bundles
    const testBundles = await prisma.testBundle.findMany({
      where: { isActive: true },
      orderBy: { testsCount: "asc" },
      select: {
        id: true,
        name: true,
        testsCount: true,
        price: true,
      },
    });

    // Calculate price per test for each bundle
    const bundlesWithPricePerTest = testBundles.map((bundle) => ({
      ...bundle,
      pricePerTest: Math.round(bundle.price / bundle.testsCount),
      savings:
        bundle.testsCount > 1
          ? Math.round((1 - bundle.price / bundle.testsCount / 350) * 100)
          : 0,
    }));

    // Get active VIP packages
    const vipPackages = await prisma.vipPackage.findMany({
      where: { isActive: true },
      orderBy: { durationDays: "asc" },
      select: {
        id: true,
        name: true,
        durationDays: true,
        price: true,
        features: true,
      },
    });

    // Parse features JSON
    const vipPackagesWithFeatures = vipPackages.map((pkg) => ({
      ...pkg,
      features: pkg.features ? JSON.parse(pkg.features) : [],
      pricePerDay: Math.round(pkg.price / pkg.durationDays),
    }));

    return successResponse({
      testBundles: bundlesWithPricePerTest,
      vipPackages: vipPackagesWithFeatures,
    });
  } catch (error) {
    console.error("Error fetching packages:", error);
    return errorResponse("Ошибка загрузки пакетов");
  }
}
