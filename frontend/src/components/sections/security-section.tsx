export default function SecuritySection() {
  return (
    <section className="py-20 px-4 bg-white dark:bg-[#1a1a1a]">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-white rounded-[20px] p-8 md:p-12 border border-[#c0e0de] dark:border-[#3a4a4a]">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-[#afcad0] rounded-xl flex items-center justify-center">
              <svg className="w-7 h-7 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-black dark:text-white">Безопасность и анти-слив</h2>
          </div>
          <div className="space-y-6 text-black dark:text-white/90">
            <p className="text-lg">
              <span className="font-semibold text-black dark:text-white">Уникальные варианты:</span> Каждый вариант формируется случайно из большого банка задач — история, грамотность чтения, мат. грамотность + выбранные профильные. Вопросы внутри перемешиваются.
            </p>
            <p className="text-lg">
              <span className="font-semibold text-black dark:text-white">Защита от копирования:</span> Мы ограничиваем копирование и добавляем водяные знаки с ID пользователя в задания — это снижает риск сливов.
            </p>
            <p className="text-black/70 dark:text-white/70">
              Результаты конфиденциальны и видны только вам. Честная подготовка — залог успеха на реальном экзамене.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
