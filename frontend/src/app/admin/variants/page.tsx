"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Layers } from "lucide-react";

interface Combination {
  id: string;
  name: string;
  code: string;
  isCreative: boolean;
  maxScore: number;
  totalQuestions: number;
  timeMinutes: number;
  subjects?: { id: string; name: string; code: string }[];
  _count?: { tests: number };
}

export default function AdminVariantsPage() {
  const [combinations, setCombinations] = useState<Combination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch("/api/admin/combinations", { credentials: "include" })
      .then((r) => {
        if (!r.ok) throw new Error(r.status === 403 ? "Доступ запрещён" : "Ошибка загрузки");
        return r.json();
      })
      .then((data) => {
        if (data.success && data.data?.combinations != null) {
          setCombinations(data.data.combinations);
        } else {
          setCombinations([]);
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Ошибка");
        setCombinations([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Варианты</h1>
          <p className="text-gray-600 text-sm mt-1">
            Комбинации предметов (SubjectCombination). Внутри варианта создаются тесты.
          </p>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500">Загрузка...</p>
      ) : error ? (
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-amber-600">{error}</p>
          <p className="text-gray-500 text-sm mt-2">
            Убедитесь, что бэкенд реализует GET /api/admin/combinations (см. docs/front-admin.md).
          </p>
        </div>
      ) : combinations.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm text-center">
          <Layers className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600">Вариантов пока нет</p>
          <p className="text-gray-500 text-sm mt-1">
            Эндпоинты для создания: POST /api/admin/combinations (см. docs/front-admin.md).
          </p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <ul className="divide-y divide-gray-200">
            {combinations.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/admin/variants/${c.id}`}
                  className="flex items-center justify-between px-4 py-4 hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-gray-900">{c.name}</p>
                    <p className="text-sm text-gray-500">
                      {c.code} · {c.totalQuestions} заданий · {c.timeMinutes} мин · макс. {c.maxScore} б.
                      {c._count != null && ` · тестов: ${c._count.tests}`}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
