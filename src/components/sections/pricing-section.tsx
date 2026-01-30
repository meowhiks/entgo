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
    <section className="min-h-screen flex items-center py-20 px-4">
      <div className="max-w-6xl mx-auto w-full">
        <h2 className="text-3xl md:text-5xl font-bold text-[#2D4354] dark:text-[#e5e5e5] text-center mb-4">
          VIP-подписка ENTgo
        </h2>
        <p className="text-[#73766A] dark:text-[#a0a0a0] text-center mb-12 text-lg max-w-2xl mx-auto">
          Получите максимум от подготовки
        </p>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free */}
          <div className="bg-white/70 dark:bg-[#252525]/70 backdrop-blur-sm rounded-[20px] p-8 border border-[#73766A]/10 dark:border-[#404040] flex flex-col transition-colors">
            <div className="text-center mb-6">
              <span className="text-sm font-medium text-[#73766A] dark:text-[#a0a0a0] uppercase tracking-wide">Бесплатно</span>
              <div className="text-5xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mt-2">0 ₸</div>
            </div>
            <ul className="space-y-4 flex-1">
              {freeFeatures.map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-[#534145] dark:text-[#a0a0a0]">
                  <svg className="w-5 h-5 text-green-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <button className="w-full mt-8 py-4 border border-[#73766A]/20 dark:border-[#404040] text-[#2D4354] dark:text-[#e5e5e5] font-semibold rounded-xl hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] transition-colors">
              Начать бесплатно
            </button>
          </div>

          {/* VIP */}
          <div className="bg-[#2D4354] dark:bg-[#9E6752] rounded-[20px] p-8 relative overflow-hidden flex flex-col transition-colors">
            <div className="absolute top-4 right-4 bg-[#FED7A5] text-[#2D4354] text-xs font-bold px-3 py-1 rounded-full">
              ПОПУЛЯРНО
            </div>
            <div className="text-center mb-6">
              <span className="text-sm font-medium text-[#FED7A5] uppercase tracking-wide">VIP</span>
              <div className="text-5xl font-bold text-white mt-2">
                2 990 ₸
                <span className="text-lg font-normal text-white/60">/мес</span>
              </div>
            </div>
            <ul className="space-y-4 flex-1">
              {vipFeatures.map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-white/90">
                  <svg className="w-5 h-5 text-[#FED7A5] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <button className="w-full mt-8 py-4 bg-[#9E6752] dark:bg-[#FED7A5] text-white dark:text-[#2D4354] font-semibold rounded-xl hover:bg-[#FED7A5] dark:hover:bg-white hover:text-[#2D4354] transition-colors">
              Оформить VIP
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
