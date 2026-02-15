import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const TOKEN_EXPIRY = "7d";

export interface JWTPayload {
  userId: string;
  email: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

export function getTokenFromRequest(req: Request): string | null {
  const token = req.cookies?.auth_token;
  if (token) return token;

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }
  return null;
}

export async function getCurrentUser(req: Request) {
  const token = getTokenFromRequest(req);
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      name: true,
      avatar: true,
      isVip: true,
      vipExpiresAt: true,
      createdAt: true,
      selectedCombinationId: true,
      selectedCombination: {
        select: {
          id: true,
          name: true,
          code: true,
        },
      },
      streak: {
        select: {
          currentStreak: true,
          maxStreak: true,
          lastActivityAt: true,
          streakProtected: true,
        },
      },
    },
  });

  return user;
}

export function setAuthCookie(res: Response, token: string) {
  res.cookie("auth_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7 * 1000, // 7 days in ms
    path: "/",
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie("auth_token", { path: "/" });
}

export function isVipActive(user: { isVip: boolean; vipExpiresAt: Date | null }): boolean {
  if (!user.isVip) return false;
  if (!user.vipExpiresAt) return true;
  return new Date(user.vipExpiresAt) > new Date();
}

export async function requireAdmin(req: Request) {
  const user = await getCurrentUser(req);
  if (!user) {
    throw new Error("Unauthorized");
  }

  const fullUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { role: true },
  });

  if (!fullUser || (fullUser.role !== "admin" && fullUser.role !== "moderator")) {
    throw new Error("Forbidden: Admin access required");
  }

  return user;
}

// Express middleware version
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  getCurrentUser(req).then(user => {
    if (!user) {
      res.status(401).json({ success: false, error: "Необходимо авторизоваться" });
      return;
    }
    (req as any).user = user;
    next();
  }).catch(() => {
    res.status(500).json({ success: false, error: "Ошибка авторизации" });
  });
}
