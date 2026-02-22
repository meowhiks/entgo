"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Flame, Target, Play } from "lucide-react";

export default function StreakPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [streak, setStreak] = useState<{ current: number; max: number } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
    if (user) {
      fetch("/api/streak", { credentials: "include" })
        .then((r) => r.json())
        .then((d) => d.success && setStreak(d.data?.streak ?? { current: 0, max: 0 }));
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="rounded-full h-12 w-12 bg-stone-300 dark:bg-stone-600 animate-pulse" />
      </div>
    );
  }

  const current = streak?.current ?? 0;
  const max = streak?.max ?? 0;

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-black dark:text-white mb-1">Ежедневная серия</h1>
        <p className="text-stone-600 dark:text-stone-400 text-sm">Отвечайте на вопросы каждый день</p>
      </div>

      <div className="rounded-2xl p-6 bg-stone-50 dark:bg-stone-900/30">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-xl bg-stone-200 dark:bg-stone-700 flex items-center justify-center">
            <Flame className="w-8 h-8 text-black dark:text-white" />
          </div>
          <div>
            <div className="text-3xl font-bold text-black dark:text-white">{current}</div>
            <div className="text-stone-600 dark:text-stone-400 text-sm">дней подряд</div>
            <div className="text-xs text-stone-500 dark:text-stone-500 mt-1">Рекорд: {max} дней</div>
          </div>
        </div>
        <div className="h-2 bg-stone-200 dark:bg-stone-700 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-stone-400 dark:bg-stone-500 rounded-full"
            style={{ width: `${Math.min((current / 30) * 100, 100)}%` }}
          />
        </div>
        <button className="w-full py-3 rounded-lg font-medium bg-stone-300 dark:bg-stone-600 text-black dark:text-white flex items-center justify-center gap-2">
          <Play className="w-5 h-5 fill-current" />
          Начать вопросы дня
        </button>
      </div>

      <div className="rounded-2xl p-5 bg-stone-50 dark:bg-stone-900/30">
        <div className="flex items-center gap-2 mb-2">
          <Target className="w-5 h-5 text-stone-600 dark:text-stone-400" />
          <span className="font-medium text-black dark:text-white text-sm">Цель дня</span>
        </div>
        <p className="text-sm text-stone-600 dark:text-stone-400">Ответьте на 10 вопросов, чтобы сохранить серию</p>
      </div>
    </div>
  );
}
