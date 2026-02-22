import Link from "next/link";
import Image from "next/image";

export default function HeroSection() {
  return (
    <section className="min-h-screen flex flex-col justify-center relative overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/kaboompics_math-calculator-geometry-homeschooling-laptop-22833.jpg"
          alt="Background"
          fill
          className="object-cover object-center"
          priority
        />
        {/* White overlay */}
        <div className="absolute inset-0 bg-white/55 dark:bg-[#1f1c19]/80"></div>
        {/* Gradient overlay for depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/50 dark:from-[#1f1c19]/50 via-transparent to-white dark:to-[#1f1c19]"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-24 pb-12 flex-1 flex flex-col justify-center text-center">
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-black dark:text-white mb-6">
          ENT<span className="text-[#afcad0]">go</span> — умная подготовка к ЕНТ
        </h1>
        <div className="max-w-3xl mx-auto mb-10">
          <p className="text-xl md:text-2xl text-black dark:text-white px-6 py-4 rounded-[20px] backdrop-blur-xl bg-white/30 dark:bg-[#2a2624]/30 border border-[#c0e0de] dark:border-[#3a4a4a]/40 shadow-lg">
            Реалистичный пробный тест на 140 баллов, подробная аналитика и ежедневный streak, чтобы не бросить подготовку
          </p>
        </div>

        {/* Triggers */}
        <div className="flex flex-wrap justify-center gap-3 md:gap-4 mb-12">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-white/90 backdrop-blur-sm rounded-full border border-[#c0e0de] dark:border-[#3a4a4a] shadow-sm">
            <span className="w-2.5 h-2.5 bg-[#afcad0] rounded-full"></span>
            <span className="text-black dark:text-white text-sm font-medium">Пробный вариант ЕНТ бесплатно</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-white/90 backdrop-blur-sm rounded-full border border-[#c0e0de] dark:border-[#3a4a4a] shadow-sm">
            <span className="w-2.5 h-2.5 bg-[#afcad0] rounded-full"></span>
            <span className="text-black dark:text-white text-sm font-medium">Структура как на реальном экзамене</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-white/90 backdrop-blur-sm rounded-full border border-[#c0e0de] dark:border-[#3a4a4a] shadow-sm">
            <span className="w-2.5 h-2.5 bg-[#afcad0] rounded-full"></span>
            <span className="text-black dark:text-white text-sm font-medium">Подробный разбор ошибок (VIP)</span>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/test"
            className="px-8 py-4 bg-[#9eb3c2] text-black font-semibold rounded-[16px] shadow-lg text-lg"
          >
            Пройти пробный ЕНТ бесплатно
          </Link>
          <Link
            href="#how-it-works"
            className="px-8 py-4 bg-white dark:bg-white/90 backdrop-blur-sm text-black dark:text-white font-semibold rounded-[16px] border border-[#c0e0de] dark:border-[#3a4a4a] text-lg"
          >
            Как это работает
          </Link>
        </div>
      </div>

      {/* Stats Bar - внизу Hero */}
      <div className="relative z-10 mt-auto pb-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="backdrop-blur-xl bg-[#afcad0] dark:bg-[#afcad0]/90 rounded-[20px] p-6 md:p-8 shadow-xl border border-[#c0e0de] dark:border-[#3a4a4a]">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-3xl md:text-4xl font-bold text-black dark:text-white">5</div>
                <div className="text-black/70 dark:text-white/70 text-sm">предметов</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-bold text-black dark:text-white">120</div>
                <div className="text-black/70 dark:text-white/70 text-sm">заданий</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-bold text-black dark:text-white">240</div>
                <div className="text-black/70 dark:text-white/70 text-sm">минут</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-bold text-black dark:text-white">140</div>
                <div className="text-black/70 dark:text-white/70 text-sm">макс. баллов</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
