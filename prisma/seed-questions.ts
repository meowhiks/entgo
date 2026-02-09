/**
 * Seed questions for ENTgo database
 * Run with: npx tsx prisma/seed-questions.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seedQuestions() {
  console.log("Seeding questions...");

  // Get subjects
  const historyKz = await prisma.subject.findUnique({ where: { code: "history_kz" } });
  const readingLiteracy = await prisma.subject.findUnique({ where: { code: "reading_literacy" } });
  const mathLiteracy = await prisma.subject.findUnique({ where: { code: "math_literacy" } });
  const math = await prisma.subject.findUnique({ where: { code: "math" } });
  const physics = await prisma.subject.findUnique({ where: { code: "physics" } });
  const chemistry = await prisma.subject.findUnique({ where: { code: "chemistry" } });
  const biology = await prisma.subject.findUnique({ where: { code: "biology" } });

  if (!historyKz || !readingLiteracy || !mathLiteracy) {
    console.error("Required subjects not found. Run main seed first.");
    return;
  }

  // ==================== ИСТОРИЯ КАЗАХСТАНА ====================
  console.log("Creating История Казахстана questions...");

  const historyTopic1 = await prisma.topic.create({
    data: {
      name: "Древний Казахстан",
      nameKz: "Ежелгі Қазақстан",
      subjectId: historyKz.id,
      order: 1,
    },
  });

  const historyTopic2 = await prisma.topic.create({
    data: {
      name: "Казахское ханство",
      nameKz: "Қазақ хандығы",
      subjectId: historyKz.id,
      order: 2,
    },
  });

  // Single choice questions
  await prisma.question.create({
    data: {
      subjectId: historyKz.id,
      topicId: historyTopic1.id,
      text: "В каком году было образовано Казахское ханство?",
      type: "single",
      points: 1,
      difficulty: 1,
      variantNumber: 1,
      explanation: "Казахское ханство было образовано в 1465 году Керей и Жанибек ханами.",
      options: {
        create: [
          { label: "A", text: "1465", isCorrect: true, order: 0 },
          { label: "B", text: "1456", isCorrect: false, order: 1 },
          { label: "C", text: "1475", isCorrect: false, order: 2 },
          { label: "D", text: "1485", isCorrect: false, order: 3 },
        ],
      },
    },
  });

  await prisma.question.create({
    data: {
      subjectId: historyKz.id,
      topicId: historyTopic2.id,
      text: "Кто был первым ханом Казахского ханства?",
      type: "single",
      points: 1,
      difficulty: 1,
      variantNumber: 1,
      isStreakQuestion: true,
      explanation: "Керей и Жанибек были основателями Казахского ханства.",
      options: {
        create: [
          { label: "A", text: "Керей хан", isCorrect: true, order: 0 },
          { label: "B", text: "Абылай хан", isCorrect: false, order: 1 },
          { label: "C", text: "Тауке хан", isCorrect: false, order: 2 },
          { label: "D", text: "Касым хан", isCorrect: false, order: 3 },
        ],
      },
    },
  });

  // Context group with image
  const contextGroup1 = await prisma.contextGroup.create({
    data: {
      subjectId: historyKz.id,
      title: "Карта Казахского ханства XVI века",
      contextType: "image",
      imageUrl: "/uploads/context/kazakh-khanate-map.jpg",
      variantNumber: 1,
    },
  });

  await prisma.question.create({
    data: {
      subjectId: historyKz.id,
      topicId: historyTopic2.id,
      text: "Согласно карте, какие территории входили в состав Казахского ханства в XVI веке?",
      type: "context_image",
      points: 1,
      difficulty: 2,
      contextGroupId: contextGroup1.id,
      variantNumber: 1,
      options: {
        create: [
          { label: "A", text: "Семиречье и Южный Казахстан", isCorrect: true, order: 0 },
          { label: "B", text: "Только Семиречье", isCorrect: false, order: 1 },
          { label: "C", text: "Только Южный Казахстан", isCorrect: false, order: 2 },
          { label: "D", text: "Весь современный Казахстан", isCorrect: false, order: 3 },
        ],
      },
    },
  });

  // ==================== ГРАМОТНОСТЬ ЧТЕНИЯ ====================
  console.log("Creating Грамотность чтения questions...");

  const readingText1 = await prisma.readingText.create({
    data: {
      subjectId: readingLiteracy.id,
      title: "Цифровые технологии в образовании",
      content: `В современном мире цифровые технологии играют всё более важную роль в образовании. Онлайн-платформы позволяют учиться в любое время и в любом месте. Искусственный интеллект помогает персонализировать обучение, адаптируя материал под каждого ученика. Виртуальная реальность создаёт immersive опыт обучения, позволяя, например, виртуально посетить исторические места или провести химический эксперимент в безопасной среде.`,
      difficulty: "small",
      wordCount: 52,
      questionCount: 2,
      variantNumber: 1,
    },
  });

  await prisma.question.create({
    data: {
      subjectId: readingLiteracy.id,
      text: "Какая главная идея текста?",
      type: "reading",
      points: 1,
      difficulty: 1,
      readingTextId: readingText1.id,
      variantNumber: 1,
      options: {
        create: [
          { label: "A", text: "Цифровые технологии улучшают образование", isCorrect: true, order: 0 },
          { label: "B", text: "Виртуальная реальность - главный инструмент обучения", isCorrect: false, order: 1 },
          { label: "C", text: "Онлайн-образование заменит традиционное", isCorrect: false, order: 2 },
          { label: "D", text: "ИИ полностью заменит учителей", isCorrect: false, order: 3 },
        ],
      },
    },
  });

  await prisma.question.create({
    data: {
      subjectId: readingLiteracy.id,
      text: "Согласно тексту, как искусственный интеллект помогает в обучении?",
      type: "reading",
      points: 1,
      difficulty: 1,
      readingTextId: readingText1.id,
      variantNumber: 1,
      options: {
        create: [
          { label: "A", text: "Персонализирует обучение", isCorrect: true, order: 0 },
          { label: "B", text: "Создаёт виртуальную реальность", isCorrect: false, order: 1 },
          { label: "C", text: "Заменяет учителей", isCorrect: false, order: 2 },
          { label: "D", text: "Проводит экзамены", isCorrect: false, order: 3 },
        ],
      },
    },
  });

  // ==================== МАТЕМАТИЧЕСКАЯ ГРАМОТНОСТЬ ====================
  console.log("Creating Математическая грамотность questions...");

  await prisma.question.create({
    data: {
      subjectId: mathLiteracy.id,
      text: "Стоимость товара составляет 15000 тенге. После скидки 20% цена стала:",
      type: "single",
      points: 1,
      difficulty: 1,
      variantNumber: 1,
      isStreakQuestion: true,
      explanation: "15000 - (15000 × 0.20) = 15000 - 3000 = 12000 тенге",
      options: {
        create: [
          { label: "A", text: "12000 тенге", isCorrect: true, order: 0 },
          { label: "B", text: "13000 тенге", isCorrect: false, order: 1 },
          { label: "C", text: "11000 тенге", isCorrect: false, order: 2 },
          { label: "D", text: "14000 тенге", isCorrect: false, order: 3 },
        ],
      },
    },
  });

  await prisma.question.create({
    data: {
      subjectId: mathLiteracy.id,
      text: "Автомобиль проехал 240 км за 3 часа. Какова его средняя скорость?",
      type: "single",
      points: 1,
      difficulty: 1,
      variantNumber: 1,
      explanation: "Скорость = Расстояние / Время = 240 / 3 = 80 км/ч",
      options: {
        create: [
          { label: "A", text: "80 км/ч", isCorrect: true, order: 0 },
          { label: "B", text: "70 км/ч", isCorrect: false, order: 1 },
          { label: "C", text: "90 км/ч", isCorrect: false, order: 2 },
          { label: "D", text: "75 км/ч", isCorrect: false, order: 3 },
        ],
      },
    },
  });

  // ==================== МАТЕМАТИКА (ПРОФИЛЬНЫЙ) ====================
  if (math) {
    console.log("Creating Математика questions...");

    const mathTopic1 = await prisma.topic.create({
      data: {
        name: "Алгебра",
        nameKz: "Алгебра",
        subjectId: math.id,
        order: 1,
      },
    });

    // Single choice
    await prisma.question.create({
      data: {
        subjectId: math.id,
        topicId: mathTopic1.id,
        text: "Решите уравнение: 2x + 5 = 13",
        type: "single",
        points: 1,
        difficulty: 1,
        variantNumber: 1,
        explanation: "2x = 13 - 5 = 8, x = 4",
        options: {
          create: [
            { label: "A", text: "x = 4", isCorrect: true, order: 0 },
            { label: "B", text: "x = 3", isCorrect: false, order: 1 },
            { label: "C", text: "x = 5", isCorrect: false, order: 2 },
            { label: "D", text: "x = 6", isCorrect: false, order: 3 },
          ],
        },
      },
    });

    // Multiple choice
    await prisma.question.create({
      data: {
        subjectId: math.id,
        topicId: mathTopic1.id,
        text: "Какие из следующих чисел являются простыми?",
        type: "multiple",
        points: 2,
        difficulty: 2,
        variantNumber: 1,
        explanation: "Простые числа делятся только на 1 и на себя: 2, 3, 5, 7...",
        options: {
          create: [
            { label: "A", text: "2", isCorrect: true, order: 0 },
            { label: "B", text: "3", isCorrect: true, order: 1 },
            { label: "C", text: "4", isCorrect: false, order: 2 },
            { label: "D", text: "5", isCorrect: true, order: 3 },
            { label: "E", text: "6", isCorrect: false, order: 4 },
            { label: "F", text: "7", isCorrect: true, order: 5 },
          ],
        },
      },
    });

    // Matching question
    await prisma.question.create({
      data: {
        subjectId: math.id,
        topicId: mathTopic1.id,
        text: "Установите соответствие между формулами и их названиями:",
        type: "matching",
        points: 2,
        difficulty: 2,
        matchPairsCount: 2,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "a² + b² = c²", matchLabel: "A", matchWith: "1", order: 0 },
            { label: "B", text: "S = πr²", matchLabel: "B", matchWith: "2", order: 1 },
            { label: "1", text: "Теорема Пифагора", matchLabel: "1", matchWith: "A", order: 2, isCorrect: true },
            { label: "2", text: "Площадь круга", matchLabel: "2", matchWith: "B", order: 3, isCorrect: true },
          ],
        },
      },
    });
  }

  // ==================== ФИЗИКА ====================
  if (physics) {
    console.log("Creating Физика questions...");

    const physicsTopic1 = await prisma.topic.create({
      data: {
        name: "Механика",
        nameKz: "Механика",
        subjectId: physics.id,
        order: 1,
      },
    });

    await prisma.question.create({
      data: {
        subjectId: physics.id,
        topicId: physicsTopic1.id,
        text: "Тело массой 2 кг движется с ускорением 3 м/с². Какова сила, действующая на тело?",
        type: "single",
        points: 1,
        difficulty: 1,
        variantNumber: 1,
        explanation: "F = m × a = 2 × 3 = 6 Н",
        options: {
          create: [
            { label: "A", text: "6 Н", isCorrect: true, order: 0 },
            { label: "B", text: "5 Н", isCorrect: false, order: 1 },
            { label: "C", text: "7 Н", isCorrect: false, order: 2 },
            { label: "D", text: "8 Н", isCorrect: false, order: 3 },
          ],
        },
      },
    });
  }

  // ==================== ХИМИЯ ====================
  if (chemistry) {
    console.log("Creating Химия questions...");

    const chemistryTopic1 = await prisma.topic.create({
      data: {
        name: "Основы химии",
        nameKz: "Химия негіздері",
        subjectId: chemistry.id,
        order: 1,
      },
    });

    await prisma.question.create({
      data: {
        subjectId: chemistry.id,
        topicId: chemistryTopic1.id,
        text: "Какой элемент имеет атомный номер 6?",
        type: "single",
        points: 1,
        difficulty: 1,
        variantNumber: 1,
        explanation: "Углерод (C) имеет атомный номер 6",
        options: {
          create: [
            { label: "A", text: "Углерод (C)", isCorrect: true, order: 0 },
            { label: "B", text: "Кислород (O)", isCorrect: false, order: 1 },
            { label: "C", text: "Азот (N)", isCorrect: false, order: 2 },
            { label: "D", text: "Водород (H)", isCorrect: false, order: 3 },
          ],
        },
      },
    });
  }

  // ==================== БИОЛОГИЯ ====================
  if (biology) {
    console.log("Creating Биология questions...");

    const biologyTopic1 = await prisma.topic.create({
      data: {
        name: "Клетка",
        nameKz: "Жасуша",
        subjectId: biology.id,
        order: 1,
      },
    });

    await prisma.question.create({
      data: {
        subjectId: biology.id,
        topicId: biologyTopic1.id,
        text: "Какой органоид клетки называют 'энергетической станцией'?",
        type: "single",
        points: 1,
        difficulty: 1,
        variantNumber: 1,
        explanation: "Митохондрии производят энергию в виде АТФ",
        options: {
          create: [
            { label: "A", text: "Митохондрии", isCorrect: true, order: 0 },
            { label: "B", text: "Ядро", isCorrect: false, order: 1 },
            { label: "C", text: "Рибосомы", isCorrect: false, order: 2 },
            { label: "D", text: "Хлоропласты", isCorrect: false, order: 3 },
          ],
        },
      },
    });
  }

  console.log("✅ Questions seeded successfully!");
}

async function main() {
  try {
    await seedQuestions();
    console.log("\n🎉 Seed completed successfully!");
  } catch (error) {
    console.error("Error seeding questions:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();
