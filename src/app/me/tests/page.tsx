"use client";

import { useState } from "react";

const testCategories = [
  { id: "all", label: "Все тесты" },
  { id: "free", label: "Бесплатные" },
  { id: "paid", label: "Платные" },
];

const tests = [
  {
    id: 1,
    title: "Пробный вариант ЕНТ",
    description: "Бесплатный пробный тест для ознакомления с платформой",
    questions: 120,
    time: 240,
    price: 0,
    isFree: true,
    subjects: ["История Казахстана", "Грамотность чтения", "Математическая грамотность", "Математика", "Физика"],
    rating: 4.7,
    reviews: 0,
  },
  {
    id: 2,
    title: "Вариант ЕНТ #1",
    description: "Полный вариант ЕНТ с реальными заданиями",
    questions: 120,
    time: 240,
    price: 1990,
    isFree: false,
    subjects: ["История Казахстана", "Грамотность чтения", "Математическая грамотность", "Математика", "Информатика"],
    rating: 4.8,
    reviews: 15,
  },
  {
    id: 3,
    title: "Вариант ЕНТ #2",
    description: "Полный вариант ЕНТ с реальными заданиями",
    questions: 120,
    time: 240,
    price: 1990,
    isFree: false,
    subjects: ["История Казахстана", "Грамотность чтения", "Математическая грамотность", "Биология", "Химия"],
    rating: 4.9,
    reviews: 23,
  },
  {
    id: 4,
    title: "Вариант ЕНТ #3",
    description: "Полный вариант ЕНТ с реальными заданиями",
    questions: 120,
    time: 240,
    price: 1990,
    isFree: false,
    subjects: ["История Казахстана", "Грамотность чтения", "Математическая грамотность", "География", "Иностранный язык"],
    rating: 4.6,
    reviews: 8,
  },
];

export default function TestsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [purchasedTests, setPurchasedTests] = useState<number[]>([]);

  const filteredTests = tests.filter((test) => {
    if (selectedCategory === "free") return test.isFree;
    if (selectedCategory === "paid") return !test.isFree;
    return true;
  });

  const handlePurchase = (testId: number) => {
    setPurchasedTests([...purchasedTests, testId]);
  };

  const handleStart = (testId: number) => {
    // Navigate to test page
    console.log("Starting test", testId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-2">Тесты ЕНТ</h1>
          <p className="text-[#73766A] dark:text-[#a0a0a0]">Выберите тест для прохождения</p>
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 flex-wrap">
        {testCategories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedCategory === category.id
                ? "bg-[#9E6752] text-white"
                : "bg-white dark:bg-[#252525] text-[#2D4354] dark:text-[#e5e5e5] border border-[#73766A]/20 dark:border-[#404040] hover:bg-[#73766A]/5 dark:hover:bg-[#404040]"
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>

      {/* Tests Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTests.map((test) => {
          const isPurchased = purchasedTests.includes(test.id) || test.isFree;

          return (
            <div
              key={test.id}
              className="bg-white dark:bg-[#252525] rounded-xl border border-[#73766A]/10 dark:border-[#404040] shadow-sm overflow-hidden hover:shadow-md transition-all"
            >
              {/* Banner */}
              <div className="h-32 bg-[#73766A]/5 dark:bg-[#404040] border-b border-[#73766A]/10 dark:border-[#505050] relative flex items-center justify-center">
                <div className="text-center text-[#2D4354] dark:text-[#e5e5e5]">
                  <div className="text-2xl font-bold mb-1">{test.questions}</div>
                  <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">заданий</div>
                </div>
                {test.isFree && (
                  <div className="absolute top-3 left-3">
                    <span className="bg-[#73766A]/10 dark:bg-[#404040] text-[#73766A] dark:text-[#a0a0a0] text-xs font-semibold px-3 py-1 rounded-full">
                      Бесплатно
                    </span>
                  </div>
                )}
              </div>

              <div className="p-5">
                <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5] mb-2 text-lg">{test.title}</h3>
                <p className="text-sm text-[#73766A] dark:text-[#a0a0a0] mb-4 line-clamp-2">{test.description}</p>

                {/* Subjects */}
                <div className="mb-4">
                  <div className="text-xs text-[#73766A] dark:text-[#a0a0a0] mb-2">Предметы:</div>
                  <div className="flex flex-wrap gap-1">
                    {test.subjects.slice(0, 3).map((subject, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-1 bg-[#73766A]/5 dark:bg-[#404040] text-[#2D4354] dark:text-[#e5e5e5] rounded border border-[#73766A]/10 dark:border-[#505050]"
                      >
                        {subject}
                      </span>
                    ))}
                    {test.subjects.length > 3 && (
                      <span className="text-xs px-2 py-1 bg-[#73766A]/5 dark:bg-[#404040] text-[#2D4354] dark:text-[#e5e5e5] rounded border border-[#73766A]/10 dark:border-[#505050]">
                        +{test.subjects.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                {/* Info */}
                <div className="flex items-center justify-between mb-4 text-sm text-[#73766A] dark:text-[#a0a0a0]">
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z" />
                    </svg>
                    <span>{test.time} мин</span>
                  </div>
                  <div className="text-sm">
                    <span className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{test.rating}</span>
                    <span className="text-xs"> ({test.reviews})</span>
                  </div>
                </div>

                {/* Action Button */}
                {isPurchased ? (
                  <button
                    onClick={() => handleStart(test.id)}
                    className="w-full py-3 rounded-lg font-semibold text-white bg-[#9E6752] hover:bg-[#534145] transition-colors"
                  >
                    Начать тест
                  </button>
                ) : (
                  <button
                    onClick={() => handlePurchase(test.id)}
                    className="w-full py-3 rounded-lg font-semibold text-white bg-[#9E6752] hover:bg-[#534145] transition-colors flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Купить за {test.price.toLocaleString()} ₸
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredTests.length === 0 && (
        <div className="text-center py-12">
          <p className="text-[#73766A] dark:text-[#a0a0a0]">Тесты не найдены</p>
        </div>
      )}
    </div>
  );
}
