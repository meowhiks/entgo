"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, FileQuestion, ClipboardCheck, CreditCard, TrendingUp } from "lucide-react";

interface Stats {
  overview: {
    totalUsers: number;
    activeUsers: number;
    vipUsers: number;
    totalQuestions: number;
    totalTests: number;
    completedTests: number;
    totalRevenue: number;
  };
  topUsers: Array<{ id: string; name: string; email: string; isVip: boolean; completedTests: number }>;
  recentPurchases: Array<{
    id: string;
    user: string;
    type: string;
    amount: number;
    packageName: string;
    createdAt: string;
  }>;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data) setStats(data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Загрузка...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="py-12">
        <p className="text-amber-600">Не удалось загрузить статистику</p>
      </div>
    );
  }

  const { overview, topUsers, recentPurchases } = stats;
  const cards = [
    { label: "Пользователей", value: overview.totalUsers, icon: Users, href: "/admin/users" },
    { label: "Вопросов", value: overview.totalQuestions, icon: FileQuestion, href: "/admin/questions" },
    { label: "Тестов пройдено", value: overview.completedTests, icon: ClipboardCheck },
    { label: "Выручка (₸)", value: overview.totalRevenue.toLocaleString(), icon: CreditCard, href: "/admin/payments" },
    { label: "Активных (30 дн.)", value: overview.activeUsers, icon: TrendingUp },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Обзор</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          const content = (
            <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-gray-600 text-sm">{c.label}</p>
                <p className="text-xl font-semibold text-gray-900 mt-1">{c.value}</p>
              </div>
              <Icon className="w-10 h-10 text-amber-500/50" />
            </div>
          );
          return c.href ? (
            <Link key={c.label} href={c.href} className="block hover:opacity-90">
              {content}
            </Link>
          ) : (
            <div key={c.label}>{content}</div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Топ пользователей по тестам</h2>
          <ul className="space-y-2">
            {topUsers.slice(0, 8).map((u) => (
              <li key={u.id} className="flex justify-between text-sm">
                <span className="text-gray-700 truncate max-w-[200px]">{u.name || u.email}</span>
                <span className="text-amber-600">{u.completedTests} тестов</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Последние платежи</h2>
          <ul className="space-y-2">
            {recentPurchases.slice(0, 8).map((p) => (
              <li key={p.id} className="flex justify-between text-sm">
                <span className="text-gray-700 truncate max-w-[180px]">{p.user}</span>
                <span className="text-emerald-600">{p.amount} ₸</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
