"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";

interface LeaderboardUser {
  rank: number;
  userId: string;
  name: string;
  avatar: string;
  score: number;
  testsCompleted: number;
  streak: number;
}

const leaderboardTypes = [
  { id: "overall", label: "Общий рейтинг" },
  { id: "monthly", label: "Месячный" },
  { id: "weekly", label: "Недельный" },
];

export default function LeaderboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [selectedType, setSelectedType] = useState("overall");
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [currentUser, setCurrentUser] = useState<LeaderboardUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }

    if (user) {
      fetchLeaderboard();
    }
  }, [user, authLoading, router, selectedType]);

  const fetchLeaderboard = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/leaderboard?type=${selectedType}&limit=10`);
      const data = await response.json();

      if (data.success) {
        setLeaderboard(data.data.leaderboard);
        setCurrentUser(data.data.currentUser);
      }
    } catch (error) {
      console.error("Failed to fetch leaderboard:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return "\u{1F947}";
    if (rank === 2) return "\u{1F948}";
    if (rank === 3) return "\u{1F949}";
    return null;
  };

  const getRankColor = (rank: number) => {
    if (rank <= 3) return "bg-stone-100 dark:bg-stone-800";
    return "bg-white dark:bg-[#111]";
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="rounded-full h-12 w-12 bg-stone-300 dark:bg-stone-600 animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-black dark:text-white mb-2">Рейтинг</h1>
        <p className="text-stone-600 dark:text-stone-400">Топ пользователей по результатам ЕНТ</p>
      </div>

      {/* Types */}
      <div className="flex gap-2 flex-wrap">
        {leaderboardTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => setSelectedType(type.id)}
            className={`px-4 py-2 rounded-lg font-medium ${
              selectedType === type.id
                ? "bg-stone-200 dark:bg-stone-700 text-black dark:text-white"
                : "bg-stone-100 dark:bg-stone-800/50 text-black dark:text-white"
            }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {/* Current User Card */}
      {currentUser && (
        <div className="bg-stone-50 dark:bg-stone-900/30 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-stone-200 dark:bg-stone-700 flex items-center justify-center text-black dark:text-white font-bold text-lg">
                {currentUser.avatar}
              </div>
              <div>
                <div className="font-semibold text-black dark:text-white text-lg">Ваше место</div>
                <div className="text-sm text-stone-600 dark:text-stone-400">#{currentUser.rank} в рейтинге</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-black dark:text-white">{currentUser.score}</div>
              <div className="text-sm text-stone-600 dark:text-stone-400">баллов</div>
            </div>
          </div>
          <div className="mt-4 pt-4 flex items-center gap-6">
            <div>
              <div className="text-xs text-stone-600 dark:text-stone-400 mb-1">Серия</div>
              <div className="font-semibold text-black dark:text-white">{currentUser.streak} дней</div>
            </div>
            <div>
              <div className="text-xs text-stone-600 dark:text-stone-400 mb-1">Пройдено тестов</div>
              <div className="font-semibold text-black dark:text-white">{currentUser.testsCompleted}</div>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard */}
      <div className="bg-stone-50 dark:bg-stone-900/30 rounded-xl overflow-hidden">
        {leaderboard.length > 0 ? (
          <div className="divide-y divide-stone-200 dark:divide-stone-700">
            {leaderboard.map((entry) => {
              const badge = getRankBadge(entry.rank);
              const bgColor = getRankColor(entry.rank);

              return (
                <div
                  key={entry.rank}
                  className={`p-4 ${bgColor}`}
                >
                  <div className="flex items-center gap-4">
                    {/* Rank */}
                    <div className="w-12 text-center">
                      {badge ? (
                        <span className="text-2xl">{badge}</span>
                      ) : (
                        <span className="text-lg font-bold text-black">#{entry.rank}</span>
                      )}
                    </div>

                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full bg-stone-200 dark:bg-stone-700 flex items-center justify-center text-black dark:text-white font-semibold shrink-0">
                      {entry.avatar}
                    </div>

                    {/* Name */}
                    <div className="flex-1">
                      <div className="font-semibold text-black dark:text-white">{entry.name}</div>
                      <div className="text-sm text-stone-600 dark:text-stone-400 flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          {entry.streak} дней
                        </span>
                      </div>
                    </div>

                    {/* Score */}
                    <div className="text-right">
                      <div className="text-xl font-bold text-black dark:text-white">{entry.score}</div>
                      <div className="text-xs text-stone-600 dark:text-stone-400">баллов</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-stone-600 dark:text-stone-400">Рейтинг пока пуст</p>
            <p className="text-sm text-stone-600 dark:text-stone-400 mt-2">Пройдите тесты, чтобы попасть в рейтинг!</p>
          </div>
        )}
      </div>

      {/* Load More */}
      {leaderboard.length >= 10 && (
        <div className="text-center">
          <button className="px-6 py-2 rounded-lg font-medium text-black dark:text-white bg-stone-200 dark:bg-stone-700">
            Показать больше
          </button>
        </div>
      )}
    </div>
  );
}
