import { Response } from "express";

export function successResponse<T>(res: Response, data: T, status = 200) {
  return res.status(status).json({ success: true, data });
}

export function errorResponse(res: Response, message: string, status = 400) {
  return res.status(status).json({ success: false, error: message });
}

export function unauthorizedResponse(res: Response, message = "Unauthorized") {
  return res.status(401).json({ success: false, error: message });
}

export function notFoundResponse(res: Response, message = "Not found") {
  return res.status(404).json({ success: false, error: message });
}

export function serverErrorResponse(res: Response, message = "Internal server error") {
  return res.status(500).json({ success: false, error: message });
}
