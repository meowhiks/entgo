import Link from "next/link";

export default function FinalCTA() {
  return (
    <section className="py-24 px-4 bg-white dark:bg-[#1a1a1a]">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-5xl font-bold text-black dark:text-white mb-6">
          Готов к ЕНТ?
        </h2>
        <p className="text-xl text-black/70 dark:text-white/70 mb-10">
          Начни с бесплатного пробного теста и узнай свой уровень
        </p>
        <Link
          href="/test"
          className="inline-block px-10 py-5 bg-[#9eb3c2] text-black font-semibold rounded-[16px] shadow-lg text-xl"
        >
          Пройти пробный ЕНТ бесплатно
        </Link>
      </div>
    </section>
  );
}
