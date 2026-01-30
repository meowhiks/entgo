"use client";

import { useState } from "react";

const leaderboardTypes = [
  { id: "overall", label: "Общий рейтинг" },
  { id: "monthly", label: "Месячный" },
  { id: "weekly", label: "Недельный" },
];

const users = [
  { rank: 1, name: "Айдар Нурланов", score: 138, streak: 45, avatar: "АН" },
  { rank: 2, name: "Данияр Касымов", score: 137, streak: 42, avatar: "ДК" },
  { rank: 3, name: "Амина Сейдахметова", score: 136, streak: 38, avatar: "АС" },
  { rank: 4, name: "Ерлан Токтаров", score: 135, streak: 35, avatar: "ЕТ" },
  { rank: 5, name: "Жанар Бекова", score: 134, streak: 33, avatar: "ЖБ" },
  { rank: 6, name: "Темирлан Абдулов", score: 133, streak: 30, avatar: "ТА" },
  { rank: 7, name: "Сабина Каримова", score: 132, streak: 28, avatar: "СК" },
  { rank: 8, name: "Асхат Муратов", score: 131, streak: 25, avatar: "АМ" },
  { rank: 9, name: "Диана Омарова", score: 130, streak: 22, avatar: "ДО" },
  { rank: 10, name: "Нурлан Жумабеков", score: 129, streak: 20, avatar: "НЖ" },
];

export default function LeaderboardPage() {
  const [selectedType, setSelectedType] = useState("overall");
  const currentUserRank = 15;
  const currentUserScore = 125;
  const currentUserStreak = 5;

  const getRankBadge = (rank: number) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return null;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return "bg-[#73766A]/5 dark:bg-[#404040] border-[#73766A]/20 dark:border-[#505050]";
    if (rank === 2) return "bg-[#73766A]/5 dark:bg-[#404040] border-[#73766A]/20 dark:border-[#505050]";
    if (rank === 3) return "bg-[#73766A]/5 dark:bg-[#404040] border-[#73766A]/20 dark:border-[#505050]";
    return "bg-white dark:bg-[#1f1f1f] border-[#73766A]/10 dark:border-[#404040]";
  };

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
      <div className="bg-white dark:bg-[#252525] rounded-xl border-2 border-[#73766A]/20 dark:border-[#404040] p-5 transition-colors">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#73766A]/10 dark:bg-[#404040] border-2 border-[#73766A]/20 dark:border-[#505050] flex items-center justify-center text-[#2D4354] dark:text-[#e5e5e5] font-bold text-lg">
              ВЫ
            </div>
            <div>
              <div className="font-semibold text-[#2D4354] dark:text-[#e5e5e5] text-lg">Ваше место</div>
              <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">#{currentUserRank} в рейтинге</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5]">{currentUserScore}</div>
            <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">баллов</div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-[#73766A]/10 dark:border-[#404040] flex items-center gap-6">
          <div>
            <div className="text-xs text-[#73766A] dark:text-[#a0a0a0] mb-1">Серия</div>
            <div className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{currentUserStreak} дней</div>
          </div>
          <div>
            <div className="text-xs text-[#73766A] dark:text-[#a0a0a0] mb-1">Пройдено тестов</div>
            <div className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">0</div>
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-white dark:bg-[#252525] rounded-xl border border-[#73766A]/10 dark:border-[#404040] shadow-sm overflow-hidden transition-colors">
        <div className="divide-y divide-[#73766A]/10">
          {users.map((user) => {
            const badge = getRankBadge(user.rank);
            const bgColor = getRankColor(user.rank);

            return (
              <div
                key={user.rank}
                className={`p-4 ${bgColor} border-l-4 ${
                  user.rank <= 3
                    ? "border-[#9E6752]"
                    : "border-transparent"
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <div className="w-12 text-center">
                    {badge ? (
                      <span className="text-2xl">{badge}</span>
                    ) : (
                      <span className="text-lg font-bold text-[#73766A]">#{user.rank}</span>
                    )}
                  </div>

                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full bg-[#73766A]/10 dark:bg-[#404040] border border-[#73766A]/20 dark:border-[#505050] flex items-center justify-center text-[#2D4354] dark:text-[#e5e5e5] font-semibold shrink-0">
                    {user.avatar}
                  </div>

                  {/* Name */}
                  <div className="flex-1">
                    <div className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{user.name}</div>
                    <div className="text-sm text-[#73766A] dark:text-[#a0a0a0] flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        {user.streak} дней
                      </span>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <div className="text-xl font-bold text-[#2D4354] dark:text-[#e5e5e5]">{user.score}</div>
                    <div className="text-xs text-[#73766A] dark:text-[#a0a0a0]">баллов</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Load More */}
      <div className="text-center">
        <button className="px-6 py-2 rounded-lg font-medium text-[#2D4354] dark:text-[#e5e5e5] border border-[#73766A]/20 dark:border-[#404040] hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] transition-colors">
          Показать больше
        </button>
      </div>
    </div>
  );
}
