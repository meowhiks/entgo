export default function TestStructureSection() {
  const combinations = [
    "Математика + Физика",
    "Математика + Информатика",
    "Биология + Химия",
    "История + Право",
  ];

  return (
    <section id="how-it-works" className="min-h-screen flex items-center py-20 px-4">
      <div className="max-w-6xl mx-auto w-full">
        <h2 className="text-3xl md:text-5xl font-bold text-[#2D4354] dark:text-[#e5e5e5] text-center mb-4">
          Что внутри одного теста
        </h2>
        <p className="text-[#73766A] dark:text-[#a0a0a0] text-center mb-12 text-lg max-w-2xl mx-auto">
          Структура полностью соответствует официальному ЕНТ
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Non-creative */}
          <div className="bg-white/70 dark:bg-[#252525]/70 backdrop-blur-sm rounded-[20px] p-8 border border-[#73766A]/10 dark:border-[#404040] shadow-sm transition-colors">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#2D4354] dark:bg-[#9E6752] rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-[#FED7A5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#2D4354] dark:text-[#e5e5e5]">Нетворческие специальности</h3>
            </div>
            <ul className="space-y-4 text-[#534145] dark:text-[#a0a0a0]">
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[#FED7A5]/30 dark:bg-[#404040] rounded-lg flex items-center justify-center text-sm font-bold text-[#9E6752] dark:text-[#FED7A5] shrink-0">20</span>
                <span>История Казахстана — контекстные задания с картами и документами</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[#FED7A5]/30 dark:bg-[#404040] rounded-lg flex items-center justify-center text-sm font-bold text-[#9E6752] dark:text-[#FED7A5] shrink-0">10</span>
                <span>Грамотность чтения — 3 текста разной сложности</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[#FED7A5]/30 dark:bg-[#404040] rounded-lg flex items-center justify-center text-sm font-bold text-[#9E6752] dark:text-[#FED7A5] shrink-0">10</span>
                <span>Математическая грамотность — задачи и диаграммы</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[#FED7A5]/30 dark:bg-[#404040] rounded-lg flex items-center justify-center text-sm font-bold text-[#9E6752] dark:text-[#FED7A5] shrink-0">80</span>
                <span>2 профильных предмета по выбранной комбинации</span>
              </li>
            </ul>
          </div>

          {/* Creative */}
          <div className="bg-white/70 dark:bg-[#252525]/70 backdrop-blur-sm rounded-[20px] p-8 border border-[#73766A]/10 dark:border-[#404040] shadow-sm transition-colors">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#9E6752] rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#2D4354] dark:text-[#e5e5e5]">Творческие специальности</h3>
            </div>
            <ul className="space-y-4 text-[#534145] dark:text-[#a0a0a0]">
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[#FED7A5]/30 dark:bg-[#404040] rounded-lg flex items-center justify-center text-sm font-bold text-[#9E6752] dark:text-[#FED7A5] shrink-0">20</span>
                <span>История Казахстана — 20 вопросов с выбором ответа</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[#FED7A5]/30 dark:bg-[#404040] rounded-lg flex items-center justify-center text-sm font-bold text-[#9E6752] dark:text-[#FED7A5] shrink-0">10</span>
                <span>Грамотность чтения — 10 вопросов по текстам</span>
              </li>
            </ul>
            <div className="mt-6 p-4 bg-[#FED7A5]/20 dark:bg-[#404040] rounded-xl transition-colors">
              <p className="text-sm text-[#534145] dark:text-[#a0a0a0]">+ Творческий экзамен в вашем учебном заведении</p>
            </div>
          </div>
        </div>

        {/* Question Types */}
        <div className="bg-[#2D4354]/5 dark:bg-[#404040] rounded-[20px] p-6 mb-12 transition-colors">
          <p className="text-center text-[#534145] dark:text-[#a0a0a0]">
            <span className="font-semibold">Типы заданий:</span> одиночный выбор, множественный выбор, соответствие, контекстные задания с картами, документами и изображениями
          </p>
        </div>

        {/* Combinations */}
        <h3 className="text-xl font-bold text-[#2D4354] dark:text-[#e5e5e5] text-center mb-6">Популярные комбинации профильных предметов</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {combinations.map((combo) => (
            <div key={combo} className="bg-white/80 dark:bg-[#252525]/80 rounded-xl p-4 text-center border border-[#73766A]/10 dark:border-[#404040] shadow-sm hover:shadow-md transition-all">
              <span className="text-[#2D4354] dark:text-[#e5e5e5] font-medium text-sm">{combo}</span>
            </div>
          ))}
        </div>
        <p className="text-center text-[#73766A] dark:text-[#a0a0a0] text-sm mt-4">Мы поддерживаем все актуальные комбинации</p>
      </div>
    </section>
  );
}
