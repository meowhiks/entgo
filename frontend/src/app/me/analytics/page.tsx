"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import {
  BarChart3,
  BookOpen,
  FileQuestion,
  Clock,
  Target,
  TrendingUp,
  Award,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";

interface AnalyticsData {
  overall: {
    totalTests: number;
    averageScore: number;
    averagePercentage: number;
    totalTimeMinutes: number;
    bestScore: number;
  };
  bySubject: Array<{
    id: string;
    name: string;
    totalQuestions: number;
    correctAnswers: number;
    totalScore: number;
    maxScore: number;
    percentage: number;
  }>;
  byTopic: Array<{
    id: string;
    name: string;
    subjectName: string;
    totalQuestions: number;
    correctAnswers: number;
    percentage: number;
  }>;
  byType: Array<{
    type: string;
    typeName: string;
    total: number;
    correct: number;
    percentage: number;
  }>;
  recentTests: Array<{
    id: string;
    testTitle: string;
    score: number;
    maxScore: number;
    percentage: number;
    completedAt: string;
    timeSpentMinutes: number;
  }>;
  recommendations: string[];
  isVip: boolean;
}

export default function AnalyticsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      fetch("/api/analytics", { credentials: "include" })
        .then((r) => r.json())
        .then((res) => {
          if (res.success && res.data) setData(res.data);
          else setError(res.error || "Ошибка загрузки");
        })
        .catch(() => setError("Ошибка сети"))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="rounded-full h-12 w-12 bg-stone-300 dark:bg-stone-600 animate-pulse" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="rounded-full h-12 w-12 bg-stone-300 dark:bg-stone-600 animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">Аналитика</h1>
        <div className="rounded-2xl p-8 bg-stone-50 dark:bg-stone-900/30 text-center">
          <p className="text-stone-600 dark:text-stone-400">{error || "Нет данных"}</p>
        </div>
      </div>
    );
  }

  const hasData = data.overall.totalTests > 0;

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-black dark:text-white mb-1">Аналитика</h1>
        <p className="text-stone-600 dark:text-stone-400 text-sm">Результаты тестов и прогресс по предметам и темам</p>
      </div>

      {!hasData && (
        <div className="rounded-2xl p-8 bg-stone-50 dark:bg-stone-900/30 text-center">
          <BarChart3 className="w-12 h-12 text-stone-400 dark:text-stone-500 mx-auto mb-3" />
          <p className="text-stone-600 dark:text-stone-400 mb-4">Пройдите тесты, чтобы увидеть аналитику</p>
          <Link
            href="/me/tests"
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 bg-stone-200 dark:bg-stone-700 text-black dark:text-white text-sm font-medium"
          >
            Перейти к тестам
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {hasData && (
        <>
          <section>
            <h2 className="text-base font-semibold text-black dark:text-white mb-4">Общая статистика</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="rounded-2xl p-4 bg-stone-50 dark:bg-stone-900/30">
                <div className="flex items-center gap-2 text-stone-500 dark:text-stone-500 text-xs mb-1">
                  <Target className="w-4 h-4" /> Тестов
                </div>
                <div className="text-2xl font-bold text-black dark:text-white">{data.overall.totalTests}</div>
              </div>
              <div className="rounded-2xl p-4 bg-stone-50 dark:bg-stone-900/30">
                <div className="flex items-center gap-2 text-stone-500 dark:text-stone-500 text-xs mb-1">
                  <Award className="w-4 h-4" /> Средний балл
                </div>
                <div className="text-2xl font-bold text-black dark:text-white">{data.overall.averageScore}</div>
              </div>
              <div className="rounded-2xl p-4 bg-stone-50 dark:bg-stone-900/30">
                <div className="flex items-center gap-2 text-stone-500 dark:text-stone-500 text-xs mb-1">
                  <TrendingUp className="w-4 h-4" /> Лучший
                </div>
                <div className="text-2xl font-bold text-black dark:text-white">{data.overall.bestScore}</div>
              </div>
              <div className="rounded-2xl p-4 bg-stone-50 dark:bg-stone-900/30">
                <div className="flex items-center gap-2 text-stone-500 dark:text-stone-500 text-xs mb-1">
                  <Clock className="w-4 h-4" /> Время (мин)
                </div>
                <div className="text-2xl font-bold text-black dark:text-white">{data.overall.totalTimeMinutes}</div>
              </div>
            </div>
          </section>

          <div className="h-px bg-stone-200 dark:bg-stone-700" aria-hidden />

          <section>
            <h2 className="text-base font-semibold text-black dark:text-white mb-4">По предметам</h2>
            <div className="space-y-3">
              {data.bySubject.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl p-4 bg-stone-50 dark:bg-stone-900/30 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-stone-200 dark:bg-stone-700 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-black dark:text-white" />
                    </div>
                    <div>
                      <div className="font-medium text-black dark:text-white">{s.name}</div>
                      <div className="text-xs text-stone-500 dark:text-stone-500">
                        {s.correctAnswers} из {s.totalQuestions} правильных
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-black dark:text-white">{s.percentage}%</div>
                    <div className="text-xs text-stone-500 dark:text-stone-500">
                      {s.totalScore} / {s.maxScore}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="h-px bg-stone-200 dark:bg-stone-700" aria-hidden />

          <section>
            <h2 className="text-base font-semibold text-black dark:text-white mb-4">По типам заданий</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.byType.map((t) => (
                <div
                  key={t.type}
                  className="rounded-xl p-4 bg-stone-50 dark:bg-stone-900/30 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <FileQuestion className="w-5 h-5 text-stone-500 dark:text-stone-500" />
                    <span className="text-sm font-medium text-black dark:text-white">{t.typeName}</span>
                  </div>
                  <span className="font-semibold text-black dark:text-white">{t.percentage}%</span>
                </div>
              ))}
            </div>
          </section>

          {data.isVip && data.byTopic.length > 0 && (
            <>
              <div className="h-px bg-stone-200 dark:bg-stone-700" aria-hidden />
              <section>
                <h2 className="text-base font-semibold text-black dark:text-white mb-4">По темам (Premium)</h2>
                <div className="space-y-2">
                  {data.byTopic.slice(0, 10).map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl p-3 bg-stone-50 dark:bg-stone-900/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-medium text-black dark:text-white text-sm">{t.name}</div>
                        <div className="text-xs text-stone-500 dark:text-stone-500">{t.subjectName}</div>
                      </div>
                      <span
                        className={`font-medium text-sm ${
                          t.percentage < 50 ? "text-red-600 dark:text-red-400" : "text-black dark:text-white"
                        }`}
                      >
                        {t.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {data.recentTests.length > 0 && (
            <>
              <div className="h-px bg-stone-200 dark:bg-stone-700" aria-hidden />
              <section>
                <h2 className="text-base font-semibold text-black dark:text-white mb-4">Недавние тесты</h2>
                <div className="space-y-2">
                  {data.recentTests.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl p-4 bg-stone-50 dark:bg-stone-900/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-medium text-black dark:text-white text-sm">{t.testTitle}</div>
                        <div className="text-xs text-stone-500 dark:text-stone-500">
                          {new Date(t.completedAt).toLocaleDateString("ru")} · {t.timeSpentMinutes} мин
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-black dark:text-white">{t.score} / {t.maxScore}</div>
                        <div className="text-xs text-stone-500 dark:text-stone-500">{t.percentage}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {data.isVip && data.recommendations.length > 0 && (
            <>
              <div className="h-px bg-stone-200 dark:bg-stone-700" aria-hidden />
              <section>
                <h2 className="text-base font-semibold text-black dark:text-white mb-4">Рекомендации</h2>
                <ul className="space-y-2">
                  {data.recommendations.map((rec, i) => (
                    <li
                      key={i}
                      className="rounded-xl p-3 bg-stone-50 dark:bg-stone-900/30 text-sm text-stone-700 dark:text-stone-300 flex items-start gap-2"
                    >
                      <span className="text-stone-400 dark:text-stone-500 mt-0.5">•</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
