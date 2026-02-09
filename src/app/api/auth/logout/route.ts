import { clearAuthCookie } from "@/lib/auth";
import { successResponse, serverErrorResponse } from "@/lib/api-response";

export async function POST() {
  try {
    await clearAuthCookie();
    return successResponse({ message: "Вы успешно вышли из системы" });
  } catch (error) {
    console.error("Logout error:", error);
    return serverErrorResponse("Ошибка при выходе");
  }
}
