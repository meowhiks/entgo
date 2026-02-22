import Link from "next/link";

const streakLevels = [
  { emoji: "\uD83C\uDF31", name: "Новичок", days: "1\u20132 дня" },
  { emoji: "\uD83E\uDD49", name: "Bronze", days: "3\u20136 дней" },
  { emoji: "\uD83E\uDD48", name: "Silver", days: "7\u201314 дней" },
  { emoji: "\uD83E\uDD47", name: "Gold", days: "15+ дней" },
];

export default function StreakSection() {
  return (
    <section className="min-h-screen flex items-center py-20 px-4 bg-[#afcad0] dark:bg-[#1a1a1a]">
      <div className="max-w-6xl mx-auto w-full">
        <h2 className="text-3xl md:text-5xl font-bold text-black dark:text-white text-center mb-4">
          Ежедневный streak
        </h2>
        <p className="text-black/70 dark:text-white/70 text-center mb-12 text-lg max-w-2xl mx-auto">
          Мини-задания на 5{"\u201310"} минут в день, которые помогают повторять даты, формулы и термины маленькими порциями
        </p>

        {/* Streak Levels */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {streakLevels.map((level) => (
            <div key={level.name} className="flex items-center gap-3 px-6 py-4 bg-white dark:bg-[#252525] rounded-[16px] shadow-sm border border-[#c0e0de] dark:border-[#3a4a4a]">
              <span className="text-3xl">{level.emoji}</span>
              <div>
                <div className="font-semibold text-black dark:text-white">{level.name}</div>
                <div className="text-xs text-black/70 dark:text-white/70">{level.days}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div className="bg-white dark:bg-[#252525] rounded-[20px] p-8 border border-[#c0e0de] dark:border-[#3a4a4a]">
            <h3 className="font-bold text-black dark:text-white text-xl mb-6">Бесплатный streak</h3>
            <ul className="space-y-3 text-black dark:text-white/90">
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 bg-[#afcad0] rounded-full"></span>
                10 случайных вопросов
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 bg-[#afcad0] rounded-full"></span>
                Без выбора темы
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 bg-[#afcad0] rounded-full"></span>
                Только правильный ответ
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 bg-[#afcad0] rounded-full"></span>
                Пропустил день — streak сброшен
              </li>
            </ul>
          </div>

          <div className="bg-[#afcad0] dark:bg-[#afcad0] rounded-[20px] p-8 border border-[#c0e0de] dark:border-[#3a4a4a]">
            <h3 className="font-bold text-black text-xl mb-6">VIP streak</h3>
            <ul className="space-y-3 text-black">
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 bg-black rounded-full"></span>
                До 30 вопросов в день
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 bg-black rounded-full"></span>
                Выбор предмета и темы
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 bg-black rounded-full"></span>
                Подробный разбор ошибок
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 bg-black rounded-full"></span>
                Защита streak — можно пропустить день
              </li>
            </ul>
          </div>
        </div>

        <div className="text-center mt-12">
          <Link
            href="/streak"
            className="inline-flex items-center gap-2 px-8 py-4 bg-[#9eb3c2] text-black font-semibold rounded-[16px] shadow-lg text-lg"
          >
            {"\uD83D\uDD25"} Начать streak сегодня
          </Link>
        </div>
      </div>
    </section>
  );
}
