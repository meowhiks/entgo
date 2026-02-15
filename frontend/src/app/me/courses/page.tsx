"use client";

import { useState } from "react";

const subjectCombinations = [
  { id: "math-physics", label: "Математика + Физика", subjects: ["Математика", "Физика"] },
  { id: "math-informatics", label: "Математика + Информатика", subjects: ["Математика", "Информатика"] },
  { id: "math-geography", label: "Математика + География", subjects: ["Математика", "География"] },
  { id: "biology-chemistry", label: "Биология + Химия", subjects: ["Биология", "Химия"] },
  { id: "biology-geography", label: "Биология + География", subjects: ["Биология", "География"] },
  { id: "foreign-world", label: "Иностранный язык + Всемирная история", subjects: ["Иностранный язык", "Всемирная история"] },
  { id: "geography-foreign", label: "География + Иностранный язык", subjects: ["География", "Иностранный язык"] },
  { id: "world-law", label: "Всемирная история + Основы права", subjects: ["Всемирная история", "Основы права"] },
  { id: "world-geography", label: "Всемирная история + География", subjects: ["Всемирная история", "География"] },
  { id: "kazakh-lit", label: "Казахский язык + Казахская литература", subjects: ["Казахский язык", "Казахская литература"] },
  { id: "russian-lit", label: "Русский язык + Русская литература", subjects: ["Русский язык", "Русская литература"] },
  { id: "chemistry-physics", label: "Химия + Физика", subjects: ["Химия", "Физика"] },
  { id: "creative", label: "Творческий экзамен", subjects: ["История Казахстана", "Грамотность чтения"] },
];

const courses = [
  {
    id: 1,
    title: "Вариант ЕНТ #1",
    combination: "math-physics",
    description: "Полный вариант ЕНТ с рандомизированными заданиями",
    questions: 120,
    time: 240,
    price: 1990,
    variants: 20,
    rating: 4.8,
    reviews: 15,
    isPurchased: false,
  },
  {
    id: 2,
    title: "Вариант ЕНТ #2",
    combination: "biology-chemistry",
    description: "Полный вариант ЕНТ с рандомизированными заданиями",
    questions: 120,
    time: 240,
    price: 1990,
    variants: 20,
    rating: 4.9,
    reviews: 23,
    isPurchased: false,
  },
  {
    id: 3,
    title: "Вариант ЕНТ #3",
    combination: "math-informatics",
    description: "Полный вариант ЕНТ с рандомизированными заданиями",
    questions: 120,
    time: 240,
    price: 1990,
    variants: 20,
    rating: 4.7,
    reviews: 12,
    isPurchased: true,
  },
];

export default function CoursesPage() {
  const [selectedCombination, setSelectedCombination] = useState<string | null>(null);
  const [purchasedCourses, setPurchasedCourses] = useState<number[]>([3]);

  const filteredCourses = selectedCombination
    ? courses.filter((course) => course.combination === selectedCombination)
    : courses;

  const handlePurchase = (courseId: number) => {
    setPurchasedCourses([...purchasedCourses, courseId]);
  };

  const handleStart = (courseId: number) => {
    console.log("Starting course", courseId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-2">Варианты ЕНТ</h1>
        <p className="text-[#73766A] dark:text-[#a0a0a0]">Выберите комбинацию предметов и вариант для прохождения</p>
      </div>

      {/* Subject Combinations Filter */}
      <div>
        <h2 className="text-lg font-semibold text-[#2D4354] dark:text-[#e5e5e5] mb-3">Комбинации предметов</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {subjectCombinations.map((combo) => (
            <button
              key={combo.id}
              onClick={() => setSelectedCombination(selectedCombination === combo.id ? null : combo.id)}
              className={`p-4 rounded-lg border text-left transition-colors ${
                selectedCombination === combo.id
                  ? "bg-[#9E6752] text-white border-[#9E6752]"
                  : "bg-white dark:bg-[#252525] text-[#2D4354] dark:text-[#e5e5e5] border-[#73766A]/20 dark:border-[#404040] hover:bg-[#73766A]/5 dark:hover:bg-[#404040]"
              }`}
            >
              <div className="font-semibold mb-1">{combo.label}</div>
              <div className={`text-xs ${selectedCombination === combo.id ? "text-white/80" : "text-[#73766A] dark:text-[#a0a0a0]"}`}>
                {combo.subjects.join(" • ")}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Courses Grid */}
      <div>
        <h2 className="text-lg font-semibold text-[#2D4354] dark:text-[#e5e5e5] mb-4">
          {selectedCombination ? "Доступные варианты" : "Все варианты"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const isPurchased = purchasedCourses.includes(course.id);
            const combination = subjectCombinations.find((c) => c.id === course.combination);

            return (
              <div
                key={course.id}
                className="bg-white dark:bg-[#252525] rounded-xl border border-[#73766A]/10 dark:border-[#404040] shadow-sm overflow-hidden hover:shadow-md transition-all"
              >
                {/* Banner */}
                <div className="h-32 bg-[#73766A]/5 dark:bg-[#404040] border-b border-[#73766A]/10 dark:border-[#505050] relative flex items-center justify-center">
                  <div className="text-center text-[#2D4354] dark:text-[#e5e5e5]">
                    <div className="text-2xl font-bold mb-1">{course.variants}</div>
                    <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">вариантов</div>
                  </div>
                  {isPurchased && (
                    <div className="absolute top-3 left-3">
                      <span className="bg-[#73766A]/10 dark:bg-[#404040] text-[#73766A] dark:text-[#a0a0a0] text-xs font-semibold px-3 py-1 rounded-full">
                        Куплено
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5] mb-2 text-lg">{course.title}</h3>
                  <p className="text-sm text-[#73766A] dark:text-[#a0a0a0] mb-3 line-clamp-2">{course.description}</p>

                  {/* Combination */}
                  {combination && (
                    <div className="mb-3">
                      <div className="text-xs text-[#73766A] dark:text-[#a0a0a0] mb-1">Комбинация:</div>
                      <div className="text-sm font-medium text-[#2D4354] dark:text-[#e5e5e5]">{combination.label}</div>
                    </div>
                  )}

                  {/* Info */}
                  <div className="space-y-2 mb-4 text-sm text-[#73766A] dark:text-[#a0a0a0]">
                    <div className="flex items-center justify-between">
                      <span>Заданий:</span>
                      <span className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{course.questions}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Время:</span>
                      <span className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{course.time} мин</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Вариантов:</span>
                      <span className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{course.variants}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Рейтинг:</span>
                      <span className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{course.rating} <span className="text-xs font-normal">({course.reviews})</span></span>
                    </div>
                  </div>

                  {/* Action Button */}
                  {isPurchased ? (
                    <button
                      onClick={() => handleStart(course.id)}
                      className="w-full py-3 rounded-lg font-semibold text-white bg-[#9E6752] hover:bg-[#534145] transition-colors"
                    >
                      Начать вариант
                    </button>
                  ) : (
                    <button
                      onClick={() => handlePurchase(course.id)}
                      className="w-full py-3 rounded-lg font-semibold text-white bg-[#9E6752] hover:bg-[#534145] transition-colors flex items-center justify-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Купить за {course.price.toLocaleString()} ₸
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {filteredCourses.length === 0 && (
        <div className="text-center py-12">
          <p className="text-[#73766A] dark:text-[#a0a0a0]">Варианты не найдены</p>
        </div>
      )}
    </div>
  );
}
