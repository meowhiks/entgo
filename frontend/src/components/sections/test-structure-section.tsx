import React from "react";

export default function TestStructureSection() {
  const combinations = [
    "Математика + Физика",
    "Математика + Информатика",
    "Биология + Химия",
    "История + Право",
  ];

  return (
    <section id="how-it-works" className="min-h-screen flex items-center py-20 px-4 bg-white dark:bg-[#1a1a1a]">
      <div className="max-w-6xl mx-auto w-full">
        <h2 className="text-3xl md:text-5xl font-bold text-black dark:text-white text-center mb-4">
          Что внутри одного теста
        </h2>
        <p className="text-black/70 dark:text-white/70 text-center mb-12 text-lg max-w-2xl mx-auto">
          Структура полностью соответствует официальному ЕНТ
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Non-creative */}
          <div className="bg-white dark:bg-white rounded-[20px] p-8 border border-[#c0e0de] dark:border-[#3a4a4a] shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#afcad0] rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-black dark:text-white">Нетворческие специальности</h3>
            </div>
            <ul className="space-y-4 text-black dark:text-white/90">
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[#afcad0] rounded-lg flex items-center justify-center text-sm font-bold text-black shrink-0">20</span>
                <span>История Казахстана — контекстные задания с картами и документами</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[#afcad0] rounded-lg flex items-center justify-center text-sm font-bold text-black shrink-0">10</span>
                <span>Грамотность чтения — 3 текста разной сложности</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[#afcad0] rounded-lg flex items-center justify-center text-sm font-bold text-black shrink-0">10</span>
                <span>Математическая грамотность — задачи и диаграммы</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[#afcad0] rounded-lg flex items-center justify-center text-sm font-bold text-black shrink-0">80</span>
                <span>2 профильных предмета по выбранной комбинации</span>
              </li>
            </ul>
          </div>

          {/* Creative */}
          <div className="bg-white dark:bg-white rounded-[20px] p-8 border border-[#c0e0de] dark:border-[#3a4a4a] shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#afcad0] rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-black dark:text-white">Творческие специальности</h3>
            </div>
            <ul className="space-y-4 text-black dark:text-white/90">
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[#afcad0] rounded-lg flex items-center justify-center text-sm font-bold text-black shrink-0">20</span>
                <span>История Казахстана — 20 вопросов с выбором ответа</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[#afcad0] rounded-lg flex items-center justify-center text-sm font-bold text-black shrink-0">10</span>
                <span>Грамотность чтения — 10 вопросов по текстам</span>
              </li>
            </ul>
            <div className="mt-6 p-4 bg-[#afcad0] rounded-xl">
              <p className="text-sm text-black dark:text-white">+ Творческий экзамен в вашем учебном заведении</p>
            </div>
          </div>
        </div>

        {/* Question Types */}
        <div className="bg-[#afcad0] dark:bg-[#afcad0] rounded-[20px] p-6 mb-12 border border-[#c0e0de] dark:border-[#3a4a4a]">
          <p className="text-center text-black dark:text-white">
            <span className="font-semibold">Типы заданий:</span> одиночный выбор, множественный выбор, соответствие, контекстные задания с картами, документами и изображениями
          </p>
        </div>

        {/* Combinations */}
        <h3 className="text-xl font-bold text-black dark:text-white text-center mb-6">Популярные комбинации профильных предметов</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {combinations.map((combo) => (
            <div key={combo} className="bg-white dark:bg-white rounded-xl p-4 text-center border border-[#c0e0de] dark:border-[#3a4a4a] shadow-sm">
              <span className="text-black dark:text-white font-medium text-sm">{combo}</span>
            </div>
          ))}
        </div>
        <p className="text-center text-black/70 dark:text-white/70 text-sm mt-4">Мы поддерживаем все актуальные комбинации</p>
      </div>
    </section>
  );
}
