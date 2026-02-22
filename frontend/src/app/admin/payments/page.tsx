"use client";

import { useEffect, useState } from "react";

interface Purchase {
  id: string;
  user: string;
  type: string;
  amount: number;
  packageName: string;
  createdAt: string;
}

export default function AdminPaymentsPage() {
  const [stats, setStats] = useState<{ recentPurchases: Purchase[]; overview: { totalRevenue: number } } | null>(null);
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
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Платежи</h1>
      <div className="bg-white border border-gray-200 rounded-xl p-4 inline-block shadow-sm">
        <p className="text-gray-600 text-sm">Общая выручка</p>
        <p className="text-2xl font-semibold text-emerald-600">
          {(stats.overview?.totalRevenue ?? 0).toLocaleString()} ₸
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <h2 className="px-4 py-3 border-b border-gray-200 font-semibold text-gray-900">Последние платежи</h2>
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3 font-medium">Пользователь</th>
              <th className="px-4 py-3 font-medium">Тип</th>
              <th className="px-4 py-3 font-medium">Сумма</th>
              <th className="px-4 py-3 font-medium">Пакет</th>
              <th className="px-4 py-3 font-medium">Дата</th>
            </tr>
          </thead>
          <tbody>
            {(stats.recentPurchases || []).map((p) => (
              <tr key={p.id} className="border-t border-gray-200">
                <td className="px-4 py-3 text-gray-900">{p.user}</td>
                <td className="px-4 py-3 text-gray-600">{p.type}</td>
                <td className="px-4 py-3 text-emerald-600">{p.amount} ₸</td>
                <td className="px-4 py-3 text-gray-600">{p.packageName}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(p.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
