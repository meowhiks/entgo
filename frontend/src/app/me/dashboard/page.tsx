// dashboard.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { 
  Flame, 
  Target, 
  Play, 
  Clock, 
  CheckCircle2, 
  Lock,
  ArrowRight,
  TrendingUp,
  Award,
  Calendar
} from "lucide-react";

interface StreakData {
  streak: { current: number; max: number; level: string };
  today: { completed: boolean; questionsAnswered: number; maxQuestions: number };
  isVip: boolean;
}

interface Test {
  id: string;
  title: string;
  description: string;
  totalQuestions: number;
  timeMinutes: number;
  isFree: boolean;
  isPurchased: boolean;
  subject?: string;
}

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [streakData, setStreakData] = useState<StreakData | null>(null);
  const [tests, setTests] = useState<Test[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) fetchData();
  }, [user, authLoading, router]);

  const fetchData = async () => {
    try {
      const [streakRes, testsRes] = await Promise.all([
        fetch("/api/streak", { credentials: "include" }),
        fetch("/api/tests?limit=4", { credentials: "include" }),
      ]);
      const [streakJson, testsJson] = await Promise.all([streakRes.json(), testsRes.json()]);
      if (streakJson.success) setStreakData(streakJson.data);
      if (testsJson.success) setTests(testsJson.data?.tests || []);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 rounded-full bg-stone-300 dark:bg-stone-600 animate-pulse" />
      </div>
    );
  }

  const todayProgress = ((streakData?.today.questionsAnswered || 0) / (streakData?.today.maxQuestions || 10)) * 100;

  return (
    <div className="max-w-5xl pb-8">
      {/* Welcome */}
      <section className="pb-8">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-bold text-black dark:text-white mb-1">
              С возвращением, {user?.name?.split(" ")[0] || "Ученик"}
            </h1>
            <p className="text-stone-600 dark:text-stone-400 text-sm">
              Готовы продолжить подготовку к ЕНТ?
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800/50 text-stone-600 dark:text-stone-400 text-sm">
            <Calendar className="w-4 h-4" />
            <span>22 февраля 2026</span>
          </div>
        </div>
      </section>

      <div className="h-px bg-stone-200 dark:bg-stone-700 my-0" aria-hidden />

      {/* Daily Streak Card */}
      <section className="py-8">
      <div className="rounded-2xl p-6 bg-stone-50 dark:bg-stone-900/30">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-stone-200 dark:bg-stone-700 flex items-center justify-center text-black dark:text-white">
              <Flame className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl font-bold text-black dark:text-white">
                  {streakData?.streak.current || 0}
                </span>
                <span className="text-stone-600 dark:text-stone-400 text-sm">дней подряд</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-stone-500 dark:text-stone-500">
                <Award className="w-4 h-4" />
                <span>{streakData?.streak.level || "Новичок"}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-stone-500 dark:text-stone-500 mb-0.5">Лучший результат</div>
              <div className="text-lg font-semibold text-black dark:text-white">{streakData?.streak.max || 0} дней</div>
            </div>
            <div className="w-px h-10 bg-stone-300 dark:bg-stone-600" />
            <div className="text-right">
              <div className="text-xs text-stone-500 dark:text-stone-500 mb-0.5">Статус</div>
              <div className="text-sm font-medium text-black dark:text-white">
                {streakData?.isVip ? "Premium" : "Free"}
              </div>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="rounded-xl p-4 bg-stone-100 dark:bg-stone-800/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-stone-600 dark:text-stone-400" />
              <span className="font-medium text-black dark:text-white text-sm">Цель дня</span>
            </div>
            <span className="text-xs text-stone-500 dark:text-stone-500">
              {streakData?.today.questionsAnswered || 0} / {streakData?.today.maxQuestions || 10} вопросов
            </span>
          </div>
          <div className="h-2 bg-stone-200 dark:bg-stone-700 rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-stone-400 dark:bg-stone-500 rounded-full"
              style={{ width: `${todayProgress}%` }}
            />
          </div>
          <button
            onClick={() => router.push("/me/streak")}
            disabled={streakData?.today.completed}
            className={`w-full py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${
              streakData?.today.completed
                ? "bg-stone-200 dark:bg-stone-700 text-stone-500 dark:text-stone-500 cursor-default"
                : "bg-stone-300 dark:bg-stone-600 text-black dark:text-white"
            }`}
          >
            {streakData?.today.completed ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Выполнено на сегодня
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                Продолжить серию
              </>
            )}
          </button>
        </div>
      </div>
      </section>

      <div className="h-px bg-stone-200 dark:bg-stone-700 my-0" aria-hidden />

      {/* Main Actions Grid */}
      <section className="py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          className="rounded-2xl p-5 bg-stone-50 dark:bg-stone-900/30 cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-800/50 transition-colors"
          onClick={() => router.push("/me/streak")}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="w-11 h-11 rounded-lg bg-stone-200 dark:bg-stone-700 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-black dark:text-white" />
            </div>
            <ArrowRight className="w-5 h-5 text-stone-400 dark:text-stone-500" />
          </div>
          <h3 className="text-lg font-semibold text-black dark:text-white mb-1">Ежедневная практика</h3>
          <p className="text-sm text-stone-600 dark:text-stone-400 mb-3">Поддержите серию</p>
          <div className="text-xs text-stone-500 dark:text-stone-500">
            {streakData?.today.questionsAnswered || 0} из {streakData?.today.maxQuestions || 10} выполнено
          </div>
        </div>

        <div
          className="rounded-2xl p-5 bg-stone-50 dark:bg-stone-900/30 cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-800/50 transition-colors"
          onClick={() => router.push("/me/tests")}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="w-11 h-11 rounded-lg bg-stone-200 dark:bg-stone-700 flex items-center justify-center">
              <Award className="w-5 h-5 text-black dark:text-white" />
            </div>
            <ArrowRight className="w-5 h-5 text-stone-400 dark:text-stone-500" />
          </div>
          <h3 className="text-lg font-semibold text-black dark:text-white mb-1">Пробный вариант</h3>
          <p className="text-sm text-stone-600 dark:text-stone-400 mb-3">Полноценный тест на 120 вопросов</p>
          <div className="text-xs text-stone-500 dark:text-stone-500 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            240 минут
          </div>
        </div>
      </div>
      </section>

      <div className="h-px bg-stone-200 dark:bg-stone-700 my-0" aria-hidden />

      {/* Recommended Tests */}
      <section className="py-8">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-black dark:text-white">Рекомендуемые варианты</h2>
          <button
            onClick={() => router.push("/me/tests")}
            className="text-sm text-stone-600 dark:text-stone-400 font-medium flex items-center gap-1"
          >
            Все тесты
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tests.map((test) => (
            <div
              key={test.id}
              onClick={() => router.push(`/me/test/${test.id}`)}
              className="rounded-2xl p-5 bg-stone-50 dark:bg-stone-900/30 cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-800/50 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-xs font-medium text-stone-500 dark:text-stone-500 bg-stone-200 dark:bg-stone-700 px-2 py-1 rounded">
                  {test.isFree ? "Бесплатно" : "Premium"}
                </span>
                {!test.isFree && !test.isPurchased && <Lock className="w-4 h-4 text-stone-400" />}
              </div>
              <h3 className="font-semibold text-black dark:text-white mb-2">{test.title}</h3>
              <p className="text-sm text-stone-600 dark:text-stone-400 mb-4 line-clamp-2">{test.description}</p>
              <div className="flex items-center gap-4 text-xs text-stone-500 dark:text-stone-500 mb-4">
                <span className="flex items-center gap-1">
                  <Target className="w-3.5 h-3.5" />
                  {test.totalQuestions} вопросов
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {test.timeMinutes} мин
                </span>
              </div>
              <button
                className={`w-full py-2 rounded-lg text-sm font-medium ${
                  test.isPurchased || test.isFree
                    ? "bg-stone-300 dark:bg-stone-600 text-black dark:text-white"
                    : "bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-400"
                }`}
              >
                {test.isPurchased ? "Продолжить" : test.isFree ? "Начать" : "Купить"}
              </button>
            </div>
          ))}
        </div>
      </div>
      </section>

      {!streakData?.isVip && (
        <>
          <div className="h-px bg-stone-200 dark:bg-stone-700 my-0" aria-hidden />
          <section className="py-8">
          <div className="rounded-2xl p-5 bg-stone-50 dark:bg-stone-900/30 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-black dark:text-white mb-0.5">Premium</h3>
              <p className="text-sm text-stone-600 dark:text-stone-400 mb-3">Все тесты и аналитика</p>
              <button className="px-4 py-2 rounded-lg bg-stone-300 dark:bg-stone-600 text-black dark:text-white text-sm font-medium">
                Узнать больше
              </button>
            </div>
          </div>
          </section>
        </>
      )}
    </div>
  );
}
