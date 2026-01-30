import Link from "next/link";

const analyticsCards = [
  {
    icon: (
      <svg className="w-6 h-6 text-[#9E6752]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    title: "Общая статистика",
    desc: "Итоговый балл, процент правильных, время прохождения, среднее время на вопрос",
  },
  {
    icon: (
      <svg className="w-6 h-6 text-[#9E6752]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    title: "По предметам",
    desc: "Набранные баллы, максимум, процент — видно, какой предмет «тянет вниз»",
  },
  {
    icon: (
      <svg className="w-6 h-6 text-[#9E6752]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
      </svg>
    ),
    title: "По темам",
    desc: "Список тем, количество вопросов и правильных ответов, отметка слабых тем",
  },
  {
    icon: (
      <svg className="w-6 h-6 text-[#9E6752]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
    title: "По типам вопросов",
    desc: "Успешность по одиночному выбору, множественному, соответствию и контексту",
  },
];

export default function AnalyticsSection() {
  return (
    <section className="py-20 px-4 bg-white/50 dark:bg-[#1a1a1a]/50 transition-colors">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-bold text-[#2D4354] dark:text-[#e5e5e5] text-center mb-4">
          Аналитика после теста
        </h2>
        <p className="text-[#73766A] dark:text-[#a0a0a0] text-center mb-12 text-lg max-w-2xl mx-auto">
          Узнайте свои сильные и слабые стороны
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {analyticsCards.map((card, i) => (
            <div key={i} className="bg-white dark:bg-[#252525] rounded-[20px] p-6 border border-[#73766A]/10 dark:border-[#404040] shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 bg-[#FED7A5]/30 dark:bg-[#404040] rounded-xl flex items-center justify-center mb-4">
                {card.icon}
              </div>
              <h3 className="font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-2">{card.title}</h3>
              <p className="text-sm text-[#73766A] dark:text-[#a0a0a0]">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            href="/demo-report"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#2D4354] dark:bg-[#9E6752] text-white font-medium rounded-xl hover:bg-[#534145] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Посмотреть пример отчёта
          </Link>
        </div>
      </div>
    </section>
  );
}
