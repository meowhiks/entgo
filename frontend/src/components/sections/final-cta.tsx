import Link from "next/link";

export default function FinalCTA() {
  return (
    <section className="py-24 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-5xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-6">
          Готов к ЕНТ?
        </h2>
        <p className="text-xl text-[#73766A] dark:text-[#a0a0a0] mb-10">
          Начни с бесплатного пробного теста и узнай свой уровень
        </p>
        <Link
          href="/test"
          className="inline-block px-10 py-5 bg-[#9E6752] text-white font-semibold rounded-[16px] shadow-lg hover:bg-[#534145] transition-colors text-xl"
        >
          Пройти пробный ЕНТ бесплатно
        </Link>
      </div>
    </section>
  );
}
