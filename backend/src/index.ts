import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(express.static("public"));

// Routes
import authRoutes from "./routes/auth";
import testsRoutes from "./routes/tests";
import streakRoutes from "./routes/streak";
import paymentsRoutes from "./routes/payments";
import packagesRoutes from "./routes/packages";
import adminRoutes from "./routes/admin";
import analyticsRoutes from "./routes/analytics";
import reportsRoutes from "./routes/reports";
import usersRoutes from "./routes/users";
import subjectsRoutes from "./routes/subjects";
import leaderboardRoutes from "./routes/leaderboard";
import historyRoutes from "./routes/history";
import purchasesRoutes from "./routes/purchases";
import vipRoutes from "./routes/vip";
import uploadRoutes from "./routes/upload";
import toolsRoutes from "./routes/tools";
import cronRoutes from "./routes/cron";

app.use("/api/auth", authRoutes);
app.use("/api/tests", testsRoutes);
app.use("/api/streak", streakRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/packages", packagesRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/subjects", subjectsRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/purchases", purchasesRoutes);
app.use("/api/vip", vipRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/tools", toolsRoutes);
app.use("/api/cron", cronRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});

export default app;
