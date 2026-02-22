const freeFeatures = [
  "Пробный вариант ЕНТ",
  "Базовая статистика после теста",
  "10 streak-вопросов в день",
  "Только правильный ответ (без разбора)",
];

const vipFeatures = [
  "Всё из бесплатного тарифа",
  "Подробные разборы неправильных ответов",
  "Полная аналитика по предметам и темам",
  "Персональные рекомендации",
  "PDF-отчёты по каждому тесту",
  "До 30 streak-вопросов в день",
  "Защита streak (пропустить 1 день)",
  "Доступ к сложным вопросам",
];

export default function PricingSection() {
  return (
    <section className="min-h-screen flex items-center py-20 px-4 bg-white dark:bg-[#1a1a1a]">
      <div className="max-w-6xl mx-auto w-full">
        <h2 className="text-3xl md:text-5xl font-bold text-black dark:text-white text-center mb-4">
          VIP-подписка ENTgo
        </h2>
        <p className="text-black/70 dark:text-white/70 text-center mb-12 text-lg max-w-2xl mx-auto">
          Получите максимум от подготовки
        </p>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free */}
          <div className="bg-white dark:bg-white/95 rounded-[20px] p-8 border border-[#c0e0de] dark:border-[#3a4a4a] flex flex-col">
            <div className="text-center mb-6">
              <span className="text-sm font-medium text-black/70 dark:text-white/70 uppercase tracking-wide">Бесплатно</span>
              <div className="text-5xl font-bold text-black dark:text-white mt-2">0 ₸</div>
            </div>
            <ul className="space-y-4 flex-1">
              {freeFeatures.map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-black dark:text-white">
                  <svg className="w-5 h-5 text-[#afcad0] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <button className="w-full mt-8 py-4 border border-[#c0e0de] dark:border-[#3a4a4a] text-black dark:text-white font-semibold rounded-xl bg-white dark:bg-transparent">
              Начать бесплатно
            </button>
          </div>

          {/* VIP */}
          <div className="bg-[#afcad0] dark:bg-[#afcad0] rounded-[20px] p-8 relative overflow-hidden flex flex-col border border-[#c0e0de] dark:border-[#3a4a4a]">
            <div className="absolute top-4 right-4 bg-[#9eb3c2] text-black text-xs font-bold px-3 py-1 rounded-full">
              ПОПУЛЯРНО
            </div>
            <div className="text-center mb-6">
              <span className="text-sm font-medium text-black/80 uppercase tracking-wide">VIP</span>
              <div className="text-5xl font-bold text-black mt-2">
                2 990 ₸
                <span className="text-lg font-normal text-black/60">/мес</span>
              </div>
            </div>
            <ul className="space-y-4 flex-1">
              {vipFeatures.map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-black">
                  <svg className="w-5 h-5 text-black shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <button className="w-full mt-8 py-4 bg-[#9eb3c2] text-black font-semibold rounded-xl">
              Оформить VIP
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
