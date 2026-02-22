"use client";

import { useEffect, useState } from "react";

interface Stats {
  overview: Record<string, number>;
  questionsBySubject: Array<{ subject: string; code: string; count: number }>;
  userRegistrations: Array<{ date: string; count: number }>;
  revenueByDay: Array<{ date: string; revenue: number }>;
}

export default function AdminAnalyticsPage() {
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

  if (loading) return <p className="text-gray-500">Загрузка...</p>;
  if (!stats) return <p className="text-amber-600">Ошибка загрузки</p>;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Аналитика</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-gray-600 text-sm">Пользователей</p>
          <p className="text-xl font-semibold text-gray-900">{stats.overview?.totalUsers ?? 0}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-gray-600 text-sm">Активных (30 дн.)</p>
          <p className="text-xl font-semibold text-gray-900">{stats.overview?.activeUsers ?? 0}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-gray-600 text-sm">Тестов завершено</p>
          <p className="text-xl font-semibold text-gray-900">{stats.overview?.completedTests ?? 0}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-gray-600 text-sm">Выручка (₸)</p>
          <p className="text-xl font-semibold text-emerald-600">
            {(stats.overview?.totalRevenue ?? 0).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Вопросы по предметам</h2>
          <ul className="space-y-2">
            {(stats.questionsBySubject || []).map((s) => (
              <li key={s.code} className="flex justify-between text-sm">
                <span className="text-gray-700">{s.subject}</span>
                <span className="text-amber-600">{s.count}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Выручка по дням (последние 30)</h2>
          <ul className="space-y-2 max-h-64 overflow-y-auto">
            {(stats.revenueByDay || []).slice(0, 30).map((r) => (
              <li key={r.date} className="flex justify-between text-sm">
                <span className="text-gray-600">{r.date}</span>
                <span className="text-emerald-600">{r.revenue} ₸</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
