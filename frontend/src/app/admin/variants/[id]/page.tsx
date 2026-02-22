"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Pencil, Trash2 } from "lucide-react";

interface Test {
  id: string;
  title: string;
  description?: string | null;
  totalQuestions: number;
  timeMinutes: number;
  maxScore: number;
  price: number;
  isPublished: boolean;
  _count?: { questions: number };
}

interface Combination {
  id: string;
  name: string;
  code: string;
}

export default function AdminVariantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [combination, setCombination] = useState<Combination | null>(null);
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    Promise.all([
      fetch("/api/admin/combinations", { credentials: "include" }).then((r) => r.json()),
      fetch(`/api/admin/tests?combinationId=${id}`, { credentials: "include" }).then((r) => r.json()),
    ])
      .then(([combRes, testsRes]) => {
        if (combRes.success && combRes.data?.combinations) {
          const found = combRes.data.combinations.find((c: Combination) => c.id === id);
          setCombination(found ?? null);
        }
        if (testsRes.success && testsRes.data?.tests != null) {
          setTests(testsRes.data.tests);
        } else {
          setTests([]);
        }
      })
      .catch(() => {
        setError("Ошибка загрузки");
        setCombination(null);
        setTests([]);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (!id) {
    return (
      <div className="space-y-6">
        <Link href="/admin/variants" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 text-sm">
          <ArrowLeft className="w-4 h-4" /> К вариантам
        </Link>
        <p className="text-gray-500">Не указан ID варианта.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/admin/variants" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 text-sm">
        <ArrowLeft className="w-4 h-4" /> К вариантам
      </Link>

      {loading ? (
        <p className="text-gray-500">Загрузка...</p>
      ) : error ? (
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-amber-600">{error}</p>
          <p className="text-gray-500 text-sm mt-2">
            GET /api/admin/combinations и GET /api/admin/tests?combinationId=... (см. docs/front-admin.md).
          </p>
        </div>
      ) : (
        <>
          {combination && (
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <h1 className="text-xl font-bold text-gray-900">{combination.name}</h1>
              <p className="text-gray-500 text-sm mt-1">{combination.code}</p>
            </div>
          )}

          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Тесты варианта</h2>
            <button
              type="button"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium"
              onClick={() => {}}
            >
              <Plus className="w-4 h-4" /> Создать тест
            </button>
          </div>

          {tests.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm text-center text-gray-500 text-sm">
              Тестов пока нет. Создание через POST /api/admin/tests с combinationId.
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">Название</th>
                    <th className="px-4 py-3 font-medium">Вопросов</th>
                    <th className="px-4 py-3 font-medium">Время (мин)</th>
                    <th className="px-4 py-3 font-medium">Цена (₸)</th>
                    <th className="px-4 py-3 font-medium">Статус</th>
                    <th className="px-4 py-3 font-medium w-24" />
                  </tr>
                </thead>
                <tbody>
                  {tests.map((t) => (
                    <tr key={t.id} className="border-t border-gray-200">
                      <td className="px-4 py-3 font-medium text-gray-900">{t.title}</td>
                      <td className="px-4 py-3 text-gray-600">{t._count?.questions ?? t.totalQuestions}</td>
                      <td className="px-4 py-3 text-gray-600">{t.timeMinutes}</td>
                      <td className="px-4 py-3 text-gray-600">{t.price}</td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            t.isPublished ? "text-emerald-600" : "text-gray-500"
                          }
                        >
                          {t.isPublished ? "Опубликован" : "Черновик"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button type="button" className="p-1.5 text-gray-500 hover:text-amber-600" title="Редактировать">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button type="button" className="p-1.5 text-gray-500 hover:text-red-600" title="Удалить">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
