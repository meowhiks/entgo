export default function DashboardPage() {
  const currentStreak = 0;
  const maxStreak = 45;
  const streakLevel = currentStreak === 0 ? "Новичок" : currentStreak <= 2 ? "Новичок" : currentStreak <= 6 ? "Bronze" : currentStreak <= 14 ? "Silver" : "Gold";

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
            <div className="bg-[#9E6752] h-2 rounded-full" style={{ width: `${(currentStreak / 15) * 100}%` }}></div>
          </div>
          <button className="px-6 py-2 bg-[#9E6752] text-white font-semibold rounded-lg hover:bg-[#534145] transition-colors">
            Начать streak
          </button>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center pt-6 border-t border-[#73766A]/10 dark:border-[#404040]">
          <div>
            <div className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-1">0/10</div>
            <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">Вопросов сегодня</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-1">0%</div>
            <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">Правильных ответов</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-1">0</div>
            <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">Минут потрачено</div>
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
                <span>0/120 заданий выполнено</span>
              </div>
              <div className="w-full bg-[#FED7A5]/20 dark:bg-[#404040] rounded-full h-2 mb-4">
                <div className="bg-[#9E6752] h-2 rounded-full" style={{ width: "0%" }}></div>
              </div>
              <button className="w-full py-3 rounded-lg font-semibold text-white bg-[#9E6752] hover:bg-[#534145] transition-colors">
                Продолжить тест
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-[#252525] rounded-xl border border-[#73766A]/10 dark:border-[#404040] shadow-sm overflow-hidden transition-colors">
            <div className="h-24 bg-[#73766A]/5 dark:bg-[#404040] flex items-center justify-center border-b border-[#73766A]/10 dark:border-[#505050]">
              <div className="text-[#2D4354] dark:text-[#e5e5e5] text-center">
                <div className="text-3xl font-bold">10</div>
                <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">вопросов</div>
              </div>
            </div>
            <div className="p-6">
              <div className="text-xs font-semibold text-[#73766A] dark:text-[#a0a0a0] uppercase mb-1">Streak</div>
              <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5] mb-3 text-lg">Ежедневная практика</h3>
              <div className="flex items-center gap-2 text-sm text-[#73766A] dark:text-[#a0a0a0] mb-3">
                <span>0/10 вопросов выполнено</span>
              </div>
              <div className="w-full bg-[#FED7A5]/20 dark:bg-[#404040] rounded-full h-2 mb-4">
                <div className="bg-[#9E6752] h-2 rounded-full" style={{ width: "0%" }}></div>
              </div>
              <button className="w-full py-3 rounded-lg font-semibold text-white bg-[#9E6752] hover:bg-[#534145] transition-colors">
                Начать streak
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Courses Section */}
      <section>
        <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">Рекомендуемые варианты</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white dark:bg-[#252525] rounded-xl border border-[#73766A]/10 dark:border-[#404040] shadow-sm overflow-hidden hover:shadow-md transition-all">
              <div className="h-32 bg-[#73766A]/5 dark:bg-[#404040] flex items-center justify-center border-b border-[#73766A]/10 dark:border-[#505050]">
                <div className="text-[#2D4354] dark:text-[#e5e5e5] text-center">
                  <div className="text-3xl font-bold mb-1">120</div>
                  <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">заданий</div>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">Вариант ЕНТ #{i}</h3>
                  <span className="bg-[#73766A]/10 dark:bg-[#404040] text-[#73766A] dark:text-[#a0a0a0] text-xs px-2 py-1 rounded">Новый</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-[#73766A] dark:text-[#a0a0a0] mb-3">
                  <span>240 минут</span>
                  <span>•</span>
                  <span>5 предметов</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">
                    <span className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">4.7</span>
                    <span className="text-xs"> (0 отзывов)</span>
                  </div>
                </div>
                <button className="w-full py-2 rounded-lg font-semibold text-white bg-[#9E6752] hover:bg-[#534145] transition-colors">
                  Начать →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
