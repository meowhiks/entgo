const features = [
  { icon: "\u{1F4DD}", text: "Реалистичные варианты ЕНТ" },
  { icon: "\u{1F9EE}", text: "Калькулятор и таблица Менделеева" },
  { icon: "\u{1F4CA}", text: "Детальная аналитика" },
  { icon: "\u{1F525}", text: "Streak для мотивации" },
  { icon: "\u{1F4C4}", text: "VIP-отчёты в PDF" },
];

export default function FeaturesStrip() {
  return (
    <section className="py-12 px-4 bg-[#afcad0] dark:bg-[#afcad0]">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
          {features.map((item, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <span className="text-4xl">{item.icon}</span>
              <span className="text-black text-sm">{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
