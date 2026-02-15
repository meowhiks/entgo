"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";

interface StreakData {
  streak: {
    current: number;
    max: number;
    level: string;
  };
  today: {
    completed: boolean;
    questionsAnswered: number;
    maxQuestions: number;
  };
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

    if (user) {
      fetchData();
    }
  }, [user, authLoading, router]);

  const fetchData = async () => {
    try {
      const [streakRes, testsRes] = await Promise.all([
        fetch("/api/streak"),
        fetch("/api/tests?limit=3"),
      ]);

      const streakJson = await streakRes.json();
      const testsJson = await testsRes.json();

      if (streakJson.success) {
        setStreakData(streakJson.data);
      }

      if (testsJson.success) {
        setTests(testsJson.data.tests.slice(0, 3));
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartStreak = () => {
    router.push("/me/streak");
  };

  const handleStartTest = (testId: string) => {
    router.push(`/me/test/${testId}`);
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#9E6752]"></div>
      </div>
    );
  }

  const currentStreak = streakData?.streak.current || 0;
  const maxStreak = streakData?.streak.max || 0;
  const streakLevel = streakData?.streak.level || "Новичок";
  const todayQuestions = streakData?.today.questionsAnswered || 0;
  const maxQuestions = streakData?.today.maxQuestions || 10;
  const todayCompleted = streakData?.today.completed || false;

  return (
    <div className="space-y-6">
      {/* Daily Streak Banner */}
      <div className="bg-white dark:bg-[#252525] rounded-xl border border-[#73766A]/10 dark:border-[#404040] shadow-sm p-6 transition-colors">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-sm text-[#73766A] dark:text-[#a0a0a0] mb-1">Ежедневная серия</div>
            <div className="text-4xl font-bold text-[#2D4354] dark:text-[#e5e5e5]">{currentStreak}</div>
            <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">дней подряд</div>
          </div>
          <div className="text-right">
            <div className="text-sm text-[#73766A] dark:text-[#a0a0a0] mb-1">Уровень</div>
            <div className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5]">{streakLevel}</div>
            <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">Лучший: {maxStreak} дней</div>
          </div>
        </div>
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 bg-[#73766A]/10 rounded-full h-2">
            <div
              className="bg-[#9E6752] h-2 rounded-full transition-all"
              style={{ width: `${Math.min((currentStreak / 15) * 100, 100)}%` }}
            ></div>
          </div>
          <button
            onClick={handleStartStreak}
            disabled={todayCompleted}
            className="px-6 py-2 bg-[#9E6752] text-white font-semibold rounded-lg hover:bg-[#534145] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {todayCompleted ? "Выполнено" : "Начать streak"}
          </button>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center pt-6 border-t border-[#73766A]/10 dark:border-[#404040]">
          <div>
            <div className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-1">
              {todayQuestions}/{maxQuestions}
            </div>
            <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">Вопросов сегодня</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-1">
              {todayCompleted ? "100%" : "0%"}
            </div>
            <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">Правильных ответов</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-1">
              {streakData?.isVip ? "VIP" : "Free"}
            </div>
            <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">Статус</div>
          </div>
        </div>
      </div>

      {/* Continue Learning Section */}
      <section>
        <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">Продолжить обучение</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-[#252525] rounded-xl border border-[#73766A]/10 dark:border-[#404040] shadow-sm overflow-hidden transition-colors">
            <div className="h-24 bg-[#73766A]/5 dark:bg-[#404040] flex items-center justify-center border-b border-[#73766A]/10 dark:border-[#505050]">
              <div className="text-[#2D4354] dark:text-[#e5e5e5] text-center">
                <div className="text-3xl font-bold">120</div>
                <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">заданий</div>
              </div>
            </div>
            <div className="p-6">
              <div className="text-xs font-semibold text-[#73766A] dark:text-[#a0a0a0] uppercase mb-1">Тест</div>
              <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5] mb-3 text-lg">Пробный вариант ЕНТ</h3>
              <div className="flex items-center gap-2 text-sm text-[#73766A] dark:text-[#a0a0a0] mb-3">
                <span>Бесплатный тест</span>
              </div>
              <div className="w-full bg-[#FED7A5]/20 dark:bg-[#404040] rounded-full h-2 mb-4">
                <div className="bg-[#9E6752] h-2 rounded-full" style={{ width: "0%" }}></div>
              </div>
              <button
                onClick={() => handleStartTest(tests[0]?.id || "")}
                className="w-full py-3 rounded-lg font-semibold text-white bg-[#9E6752] hover:bg-[#534145] transition-colors"
              >
                Начать тест
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-[#252525] rounded-xl border border-[#73766A]/10 dark:border-[#404040] shadow-sm overflow-hidden transition-colors">
            <div className="h-24 bg-[#73766A]/5 dark:bg-[#404040] flex items-center justify-center border-b border-[#73766A]/10 dark:border-[#505050]">
              <div className="text-[#2D4354] dark:text-[#e5e5e5] text-center">
                <div className="text-3xl font-bold">{maxQuestions}</div>
                <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">вопросов</div>
              </div>
            </div>
            <div className="p-6">
              <div className="text-xs font-semibold text-[#73766A] dark:text-[#a0a0a0] uppercase mb-1">Streak</div>
              <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5] mb-3 text-lg">Ежедневная практика</h3>
              <div className="flex items-center gap-2 text-sm text-[#73766A] dark:text-[#a0a0a0] mb-3">
                <span>{todayQuestions}/{maxQuestions} вопросов выполнено</span>
              </div>
              <div className="w-full bg-[#FED7A5]/20 dark:bg-[#404040] rounded-full h-2 mb-4">
                <div
                  className="bg-[#9E6752] h-2 rounded-full"
                  style={{ width: `${(todayQuestions / maxQuestions) * 100}%` }}
                ></div>
              </div>
              <button
                onClick={handleStartStreak}
                disabled={todayCompleted}
                className="w-full py-3 rounded-lg font-semibold text-white bg-[#9E6752] hover:bg-[#534145] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {todayCompleted ? "Выполнено" : "Начать streak"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Courses Section */}
      <section>
        <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">Рекомендуемые варианты</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tests.map((test, i) => (
            <div key={test.id} className="bg-white dark:bg-[#252525] rounded-xl border border-[#73766A]/10 dark:border-[#404040] shadow-sm overflow-hidden hover:shadow-md transition-all">
              <div className="h-32 bg-[#73766A]/5 dark:bg-[#404040] flex items-center justify-center border-b border-[#73766A]/10 dark:border-[#505050]">
                <div className="text-[#2D4354] dark:text-[#e5e5e5] text-center">
                  <div className="text-3xl font-bold mb-1">{test.totalQuestions}</div>
                  <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">заданий</div>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{test.title}</h3>
                  <span className="bg-[#73766A]/10 dark:bg-[#404040] text-[#73766A] dark:text-[#a0a0a0] text-xs px-2 py-1 rounded">
                    {test.isFree ? "Бесплатно" : "Платный"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-[#73766A] dark:text-[#a0a0a0] mb-3">
                  <span>{test.timeMinutes} минут</span>
                  <span>•</span>
                  <span>5 предметов</span>
                </div>
                <button
                  onClick={() => handleStartTest(test.id)}
                  className="w-full py-2 rounded-lg font-semibold text-white bg-[#9E6752] hover:bg-[#534145] transition-colors"
                >
                  {test.isPurchased ? "Начать" : "Подробнее"} →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
