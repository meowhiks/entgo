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
    if (rank === 1) return "bg-[#73766A]/5 dark:bg-[#404040] border-[#73766A]/20 dark:border-[#505050]";
    if (rank === 2) return "bg-[#73766A]/5 dark:bg-[#404040] border-[#73766A]/20 dark:border-[#505050]";
    if (rank === 3) return "bg-[#73766A]/5 dark:bg-[#404040] border-[#73766A]/20 dark:border-[#505050]";
    return "bg-white dark:bg-[#1f1f1f] border-[#73766A]/10 dark:border-[#404040]";
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#9E6752]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-2">Рейтинг</h1>
        <p className="text-[#73766A] dark:text-[#a0a0a0]">Топ пользователей по результатам ЕНТ</p>
      </div>

      {/* Types */}
      <div className="flex gap-2 flex-wrap">
        {leaderboardTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => setSelectedType(type.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedType === type.id
                ? "bg-[#9E6752] text-white"
                : "bg-white dark:bg-[#252525] text-[#2D4354] dark:text-[#e5e5e5] border border-[#73766A]/20 dark:border-[#404040] hover:bg-[#73766A]/5 dark:hover:bg-[#404040]"
            }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {/* Current User Card */}
      {currentUser && (
        <div className="bg-white dark:bg-[#252525] rounded-xl border-2 border-[#73766A]/20 dark:border-[#404040] p-5 transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#73766A]/10 dark:bg-[#404040] border-2 border-[#73766A]/20 dark:border-[#505050] flex items-center justify-center text-[#2D4354] dark:text-[#e5e5e5] font-bold text-lg">
                {currentUser.avatar}
              </div>
              <div>
                <div className="font-semibold text-[#2D4354] dark:text-[#e5e5e5] text-lg">Ваше место</div>
                <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">#{currentUser.rank} в рейтинге</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5]">{currentUser.score}</div>
              <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">баллов</div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-[#73766A]/10 dark:border-[#404040] flex items-center gap-6">
            <div>
              <div className="text-xs text-[#73766A] dark:text-[#a0a0a0] mb-1">Серия</div>
              <div className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{currentUser.streak} дней</div>
            </div>
            <div>
              <div className="text-xs text-[#73766A] dark:text-[#a0a0a0] mb-1">Пройдено тестов</div>
              <div className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{currentUser.testsCompleted}</div>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard */}
      <div className="bg-white dark:bg-[#252525] rounded-xl border border-[#73766A]/10 dark:border-[#404040] shadow-sm overflow-hidden transition-colors">
        {leaderboard.length > 0 ? (
          <div className="divide-y divide-[#73766A]/10">
            {leaderboard.map((entry) => {
              const badge = getRankBadge(entry.rank);
              const bgColor = getRankColor(entry.rank);

              return (
                <div
                  key={entry.rank}
                  className={`p-4 ${bgColor} border-l-4 ${
                    entry.rank <= 3 ? "border-[#9E6752]" : "border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Rank */}
                    <div className="w-12 text-center">
                      {badge ? (
                        <span className="text-2xl">{badge}</span>
                      ) : (
                        <span className="text-lg font-bold text-[#73766A]">#{entry.rank}</span>
                      )}
                    </div>

                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full bg-[#73766A]/10 dark:bg-[#404040] border border-[#73766A]/20 dark:border-[#505050] flex items-center justify-center text-[#2D4354] dark:text-[#e5e5e5] font-semibold shrink-0">
                      {entry.avatar}
                    </div>

                    {/* Name */}
                    <div className="flex-1">
                      <div className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{entry.name}</div>
                      <div className="text-sm text-[#73766A] dark:text-[#a0a0a0] flex items-center gap-3 mt-1">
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
                      <div className="text-xl font-bold text-[#2D4354] dark:text-[#e5e5e5]">{entry.score}</div>
                      <div className="text-xs text-[#73766A] dark:text-[#a0a0a0]">баллов</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-[#73766A] dark:text-[#a0a0a0]">Рейтинг пока пуст</p>
            <p className="text-sm text-[#73766A] dark:text-[#a0a0a0] mt-2">Пройдите тесты, чтобы попасть в рейтинг!</p>
          </div>
        )}
      </div>

      {/* Load More */}
      {leaderboard.length >= 10 && (
        <div className="text-center">
          <button className="px-6 py-2 rounded-lg font-medium text-[#2D4354] dark:text-[#e5e5e5] border border-[#73766A]/20 dark:border-[#404040] hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] transition-colors">
            Показать больше
          </button>
        </div>
      )}
    </div>
  );
}
