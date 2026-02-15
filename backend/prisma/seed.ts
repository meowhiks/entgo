import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // ==================== TEST BUNDLES ====================
  console.log("Creating test bundles...");
  const testBundles = await Promise.all([
    prisma.testBundle.upsert({
      where: { id: "bundle-1" },
      update: {},
      create: { id: "bundle-1", name: "1 тест", testsCount: 1, price: 350 },
    }),
    prisma.testBundle.upsert({
      where: { id: "bundle-2" },
      update: {},
      create: { id: "bundle-2", name: "2 теста", testsCount: 2, price: 600 },
    }),
    prisma.testBundle.upsert({
      where: { id: "bundle-5" },
      update: {},
      create: { id: "bundle-5", name: "5 тестов", testsCount: 5, price: 1400 },
    }),
    prisma.testBundle.upsert({
      where: { id: "bundle-10" },
      update: {},
      create: { id: "bundle-10", name: "10 тестов", testsCount: 10, price: 2500 },
    }),
    prisma.testBundle.upsert({
      where: { id: "bundle-20" },
      update: {},
      create: { id: "bundle-20", name: "20 тестов", testsCount: 20, price: 4000 },
    }),
  ]);
  console.log(`Created ${testBundles.length} test bundles`);

  // ==================== VIP PACKAGES ====================
  console.log("Creating VIP packages...");
  const vipPackages = await Promise.all([
    prisma.vipPackage.upsert({
      where: { id: "vip-15" },
      update: {},
      create: {
        id: "vip-15",
        name: "15 дней VIP",
        durationDays: 15,
        price: 1000,
        features: JSON.stringify([
          "Подробные разборы ответов",
          "Статистика по темам",
          "10 вопросов streak в день",
        ]),
      },
    }),
    prisma.vipPackage.upsert({
      where: { id: "vip-30" },
      update: {},
      create: {
        id: "vip-30",
        name: "30 дней VIP",
        durationDays: 30,
        price: 1400,
        features: JSON.stringify([
          "Подробные разборы ответов",
          "Полная статистика",
          "30 вопросов streak в день",
          "PDF-отчёты",
          "Защита streak",
        ]),
      },
    }),
    prisma.vipPackage.upsert({
      where: { id: "vip-90" },
      update: {},
      create: {
        id: "vip-90",
        name: "90 дней VIP",
        durationDays: 90,
        price: 3000,
        features: JSON.stringify([
          "Все функции VIP",
          "Персональные рекомендации",
          "Полная история тестов",
        ]),
      },
    }),
    prisma.vipPackage.upsert({
      where: { id: "vip-180" },
      update: {},
      create: {
        id: "vip-180",
        name: "180 дней VIP",
        durationDays: 180,
        price: 5000,
        features: JSON.stringify([
          "Все функции VIP",
          "Максимальная экономия",
          "Полный доступ на полгода",
        ]),
      },
    }),
  ]);
  console.log(`Created ${vipPackages.length} VIP packages`);

  // ==================== SUBJECTS ====================
  console.log("Creating subjects...");
  const subjects = await Promise.all([
    // Obligatory subjects
    prisma.subject.upsert({
      where: { code: "history_kz" },
      update: { subjectType: "obligatory" },
      create: {
        name: "История Казахстана",
        nameKz: "Қазақстан тарихы",
        code: "history_kz",
        description: "20 тестовых заданий – 20 баллов",
        isObligatory: true,
        subjectType: "obligatory",
        entConfig: JSON.stringify({
          singleChoice: 10,
          contextImage: 5,
          contextDocument: 5,
          totalQuestions: 20,
          maxPoints: 20,
        }),
        order: 1,
      },
    }),
    prisma.subject.upsert({
      where: { code: "reading_literacy" },
      update: { subjectType: "obligatory" },
      create: {
        name: "Грамотность чтения",
        nameKz: "Оқу сауаттылығы",
        code: "reading_literacy",
        description: "10 тестовых заданий – 10 баллов",
        isObligatory: true,
        subjectType: "obligatory",
        entConfig: JSON.stringify({
          smallText: 2,
          mediumText: 3,
          largeText: 5,
          totalQuestions: 10,
          maxPoints: 10,
        }),
        order: 2,
      },
    }),
    prisma.subject.upsert({
      where: { code: "math_literacy" },
      update: { subjectType: "obligatory" },
      create: {
        name: "Математическая грамотность",
        nameKz: "Математикалық сауаттылық",
        code: "math_literacy",
        description: "10 тестовых заданий – 10 баллов",
        isObligatory: true,
        subjectType: "obligatory",
        entConfig: JSON.stringify({
          singleChoice: 10,
          totalQuestions: 10,
          maxPoints: 10,
        }),
        order: 3,
      },
    }),
    // Profile subjects
    prisma.subject.upsert({
      where: { code: "math" },
      update: { subjectType: "profile" },
      create: {
        name: "Математика",
        nameKz: "Математика",
        code: "math",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        entConfig: JSON.stringify({
          singleChoice: 25,
          context: 5,
          matching: 5,
          multiple: 5,
          totalQuestions: 40,
          maxPoints: 50,
        }),
        order: 4,
      },
    }),
    prisma.subject.upsert({
      where: { code: "physics" },
      update: { subjectType: "profile" },
      create: {
        name: "Физика",
        nameKz: "Физика",
        code: "physics",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        entConfig: JSON.stringify({
          singleChoice: 25,
          context: 5,
          matching: 5,
          multiple: 5,
          totalQuestions: 40,
          maxPoints: 50,
        }),
        order: 5,
      },
    }),
    prisma.subject.upsert({
      where: { code: "informatics" },
      update: { subjectType: "profile" },
      create: {
        name: "Информатика",
        nameKz: "Информатика",
        code: "informatics",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        order: 6,
      },
    }),
    prisma.subject.upsert({
      where: { code: "biology" },
      update: { subjectType: "profile" },
      create: {
        name: "Биология",
        nameKz: "Биология",
        code: "biology",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        order: 7,
      },
    }),
    prisma.subject.upsert({
      where: { code: "chemistry" },
      update: { subjectType: "profile" },
      create: {
        name: "Химия",
        nameKz: "Химия",
        code: "chemistry",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        order: 8,
      },
    }),
    prisma.subject.upsert({
      where: { code: "geography" },
      update: { subjectType: "profile" },
      create: {
        name: "География",
        nameKz: "География",
        code: "geography",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        order: 9,
      },
    }),
    prisma.subject.upsert({
      where: { code: "world_history" },
      update: { subjectType: "profile" },
      create: {
        name: "Всемирная история",
        nameKz: "Дүниежүзі тарихы",
        code: "world_history",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        order: 10,
      },
    }),
    prisma.subject.upsert({
      where: { code: "foreign_lang" },
      update: { subjectType: "profile" },
      create: {
        name: "Иностранный язык",
        nameKz: "Шетел тілі",
        code: "foreign_lang",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        order: 11,
      },
    }),
    prisma.subject.upsert({
      where: { code: "law" },
      update: { subjectType: "profile" },
      create: {
        name: "Основы права",
        nameKz: "Құқық негіздері",
        code: "law",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        order: 12,
      },
    }),
    prisma.subject.upsert({
      where: { code: "kazakh_lang" },
      update: { subjectType: "profile" },
      create: {
        name: "Казахский язык",
        nameKz: "Қазақ тілі",
        code: "kazakh_lang",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        order: 13,
      },
    }),
    prisma.subject.upsert({
      where: { code: "kazakh_lit" },
      update: { subjectType: "profile" },
      create: {
        name: "Казахская литература",
        nameKz: "Қазақ әдебиеті",
        code: "kazakh_lit",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        order: 14,
      },
    }),
    prisma.subject.upsert({
      where: { code: "russian_lang" },
      update: { subjectType: "profile" },
      create: {
        name: "Русский язык",
        nameKz: "Орыс тілі",
        code: "russian_lang",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        order: 15,
      },
    }),
    prisma.subject.upsert({
      where: { code: "russian_lit" },
      update: { subjectType: "profile" },
      create: {
        name: "Русская литература",
        nameKz: "Орыс әдебиеті",
        code: "russian_lit",
        description: "Профильный предмет – 50 баллов",
        isObligatory: false,
        subjectType: "profile",
        order: 16,
      },
    }),
  ]);

  console.log(`Created ${subjects.length} subjects`);

  // Get subject IDs
  const subjectMap = subjects.reduce((acc, s) => {
    acc[s.code] = s.id;
    return acc;
  }, {} as Record<string, string>);

  // ==================== SUBJECT COMBINATIONS ====================
  console.log("Creating subject combinations...");

  // First, delete existing combinations to recreate with proper settings
  await prisma.subjectCombination.deleteMany({});

  const combinations = await Promise.all([
    prisma.subjectCombination.create({
      data: {
        name: "Математика + Физика",
        code: "math-physics",
        maxScore: 140,
        totalQuestions: 120,
        timeMinutes: 240,
        subjects: { connect: [{ id: subjectMap["math"] }, { id: subjectMap["physics"] }] },
      },
    }),
    prisma.subjectCombination.create({
      data: {
        name: "Математика + Информатика",
        code: "math-informatics",
        maxScore: 140,
        totalQuestions: 120,
        timeMinutes: 240,
        subjects: { connect: [{ id: subjectMap["math"] }, { id: subjectMap["informatics"] }] },
      },
    }),
    prisma.subjectCombination.create({
      data: {
        name: "Математика + География",
        code: "math-geography",
        maxScore: 140,
        totalQuestions: 120,
        timeMinutes: 240,
        subjects: { connect: [{ id: subjectMap["math"] }, { id: subjectMap["geography"] }] },
      },
    }),
    prisma.subjectCombination.create({
      data: {
        name: "Биология + Химия",
        code: "biology-chemistry",
        maxScore: 140,
        totalQuestions: 120,
        timeMinutes: 240,
        subjects: { connect: [{ id: subjectMap["biology"] }, { id: subjectMap["chemistry"] }] },
      },
    }),
    prisma.subjectCombination.create({
      data: {
        name: "Биология + География",
        code: "biology-geography",
        maxScore: 140,
        totalQuestions: 120,
        timeMinutes: 240,
        subjects: { connect: [{ id: subjectMap["biology"] }, { id: subjectMap["geography"] }] },
      },
    }),
    prisma.subjectCombination.create({
      data: {
        name: "Иностранный язык + Всемирная история",
        code: "foreign-worldhistory",
        maxScore: 140,
        totalQuestions: 120,
        timeMinutes: 240,
        subjects: { connect: [{ id: subjectMap["foreign_lang"] }, { id: subjectMap["world_history"] }] },
      },
    }),
    prisma.subjectCombination.create({
      data: {
        name: "География + Иностранный язык",
        code: "geography-foreign",
        maxScore: 140,
        totalQuestions: 120,
        timeMinutes: 240,
        subjects: { connect: [{ id: subjectMap["geography"] }, { id: subjectMap["foreign_lang"] }] },
      },
    }),
    prisma.subjectCombination.create({
      data: {
        name: "Всемирная история + Основы права",
        code: "worldhistory-law",
        maxScore: 140,
        totalQuestions: 120,
        timeMinutes: 240,
        subjects: { connect: [{ id: subjectMap["world_history"] }, { id: subjectMap["law"] }] },
      },
    }),
    prisma.subjectCombination.create({
      data: {
        name: "Всемирная история + География",
        code: "worldhistory-geography",
        maxScore: 140,
        totalQuestions: 120,
        timeMinutes: 240,
        subjects: { connect: [{ id: subjectMap["world_history"] }, { id: subjectMap["geography"] }] },
      },
    }),
    prisma.subjectCombination.create({
      data: {
        name: "Казахский язык + Казахская литература",
        code: "kazakh-kazlit",
        maxScore: 140,
        totalQuestions: 120,
        timeMinutes: 240,
        subjects: { connect: [{ id: subjectMap["kazakh_lang"] }, { id: subjectMap["kazakh_lit"] }] },
      },
    }),
    prisma.subjectCombination.create({
      data: {
        name: "Русский язык + Русская литература",
        code: "russian-ruslit",
        maxScore: 140,
        totalQuestions: 120,
        timeMinutes: 240,
        subjects: { connect: [{ id: subjectMap["russian_lang"] }, { id: subjectMap["russian_lit"] }] },
      },
    }),
    prisma.subjectCombination.create({
      data: {
        name: "Химия + Физика",
        code: "chemistry-physics",
        maxScore: 140,
        totalQuestions: 120,
        timeMinutes: 240,
        subjects: { connect: [{ id: subjectMap["chemistry"] }, { id: subjectMap["physics"] }] },
      },
    }),
    prisma.subjectCombination.create({
      data: {
        name: "Творческий экзамен",
        code: "creative",
        isCreative: true,
        maxScore: 30,
        totalQuestions: 30,
        timeMinutes: 240,
      },
    }),
  ]);

  console.log(`Created ${combinations.length} subject combinations`);

  // ==================== TOPICS ====================
  console.log("Creating topics...");
  const historyTopics = await Promise.all([
    prisma.topic.upsert({
      where: { id: "topic-history-ancient" },
      update: {},
      create: {
        id: "topic-history-ancient",
        name: "Древний Казахстан",
        nameKz: "Ежелгі Қазақстан",
        subjectId: subjectMap["history_kz"],
        order: 1,
      },
    }),
    prisma.topic.upsert({
      where: { id: "topic-history-medieval" },
      update: {},
      create: {
        id: "topic-history-medieval",
        name: "Средневековый Казахстан",
        nameKz: "Орта ғасырлардағы Қазақстан",
        subjectId: subjectMap["history_kz"],
        order: 2,
      },
    }),
    prisma.topic.upsert({
      where: { id: "topic-history-khanate" },
      update: {},
      create: {
        id: "topic-history-khanate",
        name: "Казахское ханство",
        nameKz: "Қазақ хандығы",
        subjectId: subjectMap["history_kz"],
        order: 3,
      },
    }),
    prisma.topic.upsert({
      where: { id: "topic-history-russia" },
      update: {},
      create: {
        id: "topic-history-russia",
        name: "Казахстан в составе Российской империи",
        nameKz: "Ресей империясы құрамындағы Қазақстан",
        subjectId: subjectMap["history_kz"],
        order: 4,
      },
    }),
    prisma.topic.upsert({
      where: { id: "topic-history-soviet" },
      update: {},
      create: {
        id: "topic-history-soviet",
        name: "Советский Казахстан",
        nameKz: "Кеңестік Қазақстан",
        subjectId: subjectMap["history_kz"],
        order: 5,
      },
    }),
    prisma.topic.upsert({
      where: { id: "topic-history-independence" },
      update: {},
      create: {
        id: "topic-history-independence",
        name: "Независимый Казахстан",
        nameKz: "Тәуелсіз Қазақстан",
        subjectId: subjectMap["history_kz"],
        order: 6,
      },
    }),
  ]);
  console.log(`Created ${historyTopics.length} history topics`);

  // ==================== READING TEXTS ====================
  console.log("Creating reading texts...");
  const readingTexts = await Promise.all([
    prisma.readingText.create({
      data: {
        subjectId: subjectMap["reading_literacy"],
        title: "Экология городов",
        content: "Современные города сталкиваются с серьёзными экологическими проблемами. Загрязнение воздуха, шум, отходы — всё это негативно влияет на здоровье жителей.",
        difficulty: "small",
        wordCount: 25,
        questionCount: 2,
        variantNumber: 1,
      },
    }),
    prisma.readingText.create({
      data: {
        subjectId: subjectMap["reading_literacy"],
        title: "История книгопечатания",
        content: "Изобретение книгопечатания Иоганном Гутенбергом в XV веке стало одним из важнейших событий в истории человечества. До этого книги переписывались вручную, что делало их дорогими и редкими. Печатный станок позволил массово производить книги, что способствовало распространению знаний и образования. Первой напечатанной книгой стала Библия.",
        difficulty: "medium",
        wordCount: 55,
        questionCount: 3,
        variantNumber: 1,
      },
    }),
    prisma.readingText.create({
      data: {
        subjectId: subjectMap["reading_literacy"],
        title: "Искусственный интеллект",
        content: "Искусственный интеллект (ИИ) — это область компьютерных наук, которая занимается созданием систем, способных выполнять задачи, требующие человеческого интеллекта. К таким задачам относятся распознавание речи, принятие решений, перевод с одного языка на другой и многое другое. История ИИ началась в 1950-х годах, когда учёные начали исследовать возможности создания машин, способных мыслить. Сегодня ИИ используется во многих сферах: от медицины до финансов, от образования до развлечений. Однако вместе с возможностями приходят и вызовы: этические вопросы, безопасность данных и влияние на рынок труда.",
        difficulty: "large",
        wordCount: 95,
        questionCount: 5,
        variantNumber: 1,
      },
    }),
  ]);
  console.log(`Created ${readingTexts.length} reading texts`);

  // ==================== CONTEXT GROUPS ====================
  console.log("Creating context groups...");
  const contextGroups = await Promise.all([
    prisma.contextGroup.create({
      data: {
        subjectId: subjectMap["history_kz"],
        title: "Карта Казахского ханства",
        imageUrl: "/images/context/kazakh-khanate-map.jpg",
        contextType: "map",
        variantNumber: 1,
      },
    }),
    prisma.contextGroup.create({
      data: {
        subjectId: subjectMap["history_kz"],
        title: "Исторический документ",
        documentText: "Указ хана Тауке о принятии законов «Жеты Жарғы» (Семь установлений) определил основные принципы управления казахским обществом в конце XVII века.",
        contextType: "document",
        variantNumber: 1,
      },
    }),
  ]);
  console.log(`Created ${contextGroups.length} context groups`);

  // ==================== QUESTIONS ====================
  console.log("Creating questions...");

  // History questions - single choice
  const historyQuestions = await Promise.all([
    prisma.question.create({
      data: {
        subjectId: subjectMap["history_kz"],
        topicId: historyTopics[2].id,
        text: "В каком году образовалось Казахское ханство?",
        type: "single",
        points: 1,
        isStreakQuestion: true,
        variantNumber: 1,
        explanation: "Казахское ханство образовалось в 1465 году, когда султаны Керей и Жанибек откочевали от хана Абулхаира.",
        options: {
          create: [
            { label: "A", text: "1456 год", isCorrect: false, order: 1 },
            { label: "B", text: "1465 год", isCorrect: true, order: 2 },
            { label: "C", text: "1470 год", isCorrect: false, order: 3 },
            { label: "D", text: "1480 год", isCorrect: false, order: 4 },
          ],
        },
      },
    }),
    prisma.question.create({
      data: {
        subjectId: subjectMap["history_kz"],
        topicId: historyTopics[2].id,
        text: "Кто были основателями Казахского ханства?",
        type: "single",
        points: 1,
        isStreakQuestion: true,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "Абылай хан и Кенесары", isCorrect: false, order: 1 },
            { label: "B", text: "Керей и Жанибек", isCorrect: true, order: 2 },
            { label: "C", text: "Касым хан и Хак-Назар", isCorrect: false, order: 3 },
            { label: "D", text: "Тауке хан и Толе би", isCorrect: false, order: 4 },
          ],
        },
      },
    }),
    prisma.question.create({
      data: {
        subjectId: subjectMap["history_kz"],
        topicId: historyTopics[5].id,
        text: "В каком году Казахстан обрёл независимость?",
        type: "single",
        points: 1,
        isStreakQuestion: true,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "1989 год", isCorrect: false, order: 1 },
            { label: "B", text: "1990 год", isCorrect: false, order: 2 },
            { label: "C", text: "1991 год", isCorrect: true, order: 3 },
            { label: "D", text: "1993 год", isCorrect: false, order: 4 },
          ],
        },
      },
    }),
  ]);

  // History context questions (linked to context groups)
  const historyContextQuestions = await Promise.all([
    prisma.question.create({
      data: {
        subjectId: subjectMap["history_kz"],
        topicId: historyTopics[2].id,
        contextGroupId: contextGroups[0].id,
        text: "На какой территории располагалось Казахское ханство согласно карте?",
        type: "context_image",
        points: 1,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "Между Волгой и Уралом", isCorrect: false, order: 1 },
            { label: "B", text: "Семиречье и Центральный Казахстан", isCorrect: true, order: 2 },
            { label: "C", text: "Только побережье Каспия", isCorrect: false, order: 3 },
            { label: "D", text: "Сибирь", isCorrect: false, order: 4 },
          ],
        },
      },
    }),
    prisma.question.create({
      data: {
        subjectId: subjectMap["history_kz"],
        topicId: historyTopics[2].id,
        contextGroupId: contextGroups[1].id,
        text: "Какой хан принял законы «Жеты Жарғы»?",
        type: "context_document",
        points: 1,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "Касым хан", isCorrect: false, order: 1 },
            { label: "B", text: "Тауке хан", isCorrect: true, order: 2 },
            { label: "C", text: "Абылай хан", isCorrect: false, order: 3 },
            { label: "D", text: "Кенесары хан", isCorrect: false, order: 4 },
          ],
        },
      },
    }),
  ]);

  // Reading questions (linked to reading texts)
  const readingQuestions = await Promise.all([
    prisma.question.create({
      data: {
        subjectId: subjectMap["reading_literacy"],
        readingTextId: readingTexts[0].id,
        text: "Какова основная тема текста?",
        type: "reading",
        points: 1,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "Красота городов", isCorrect: false, order: 1 },
            { label: "B", text: "Экологические проблемы городов", isCorrect: true, order: 2 },
            { label: "C", text: "История городов", isCorrect: false, order: 3 },
            { label: "D", text: "Транспорт в городах", isCorrect: false, order: 4 },
          ],
        },
      },
    }),
    prisma.question.create({
      data: {
        subjectId: subjectMap["reading_literacy"],
        readingTextId: readingTexts[0].id,
        text: "Что негативно влияет на здоровье жителей согласно тексту?",
        type: "reading",
        points: 1,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "Только шум", isCorrect: false, order: 1 },
            { label: "B", text: "Загрязнение, шум и отходы", isCorrect: true, order: 2 },
            { label: "C", text: "Только отходы", isCorrect: false, order: 3 },
            { label: "D", text: "Погода", isCorrect: false, order: 4 },
          ],
        },
      },
    }),
  ]);

  // Math literacy questions
  const mathLiteracyQuestions = await Promise.all([
    prisma.question.create({
      data: {
        subjectId: subjectMap["math_literacy"],
        text: "В магазине скидка 20% на все товары. Сколько будет стоить товар с первоначальной ценой 5000 тенге?",
        type: "single",
        points: 1,
        isStreakQuestion: true,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "4000 тенге", isCorrect: true, order: 1 },
            { label: "B", text: "4500 тенге", isCorrect: false, order: 2 },
            { label: "C", text: "3500 тенге", isCorrect: false, order: 3 },
            { label: "D", text: "4200 тенге", isCorrect: false, order: 4 },
          ],
        },
      },
    }),
    prisma.question.create({
      data: {
        subjectId: subjectMap["math_literacy"],
        text: "Найдите площадь прямоугольника со сторонами 8 см и 5 см.",
        type: "single",
        points: 1,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "13 см²", isCorrect: false, order: 1 },
            { label: "B", text: "26 см²", isCorrect: false, order: 2 },
            { label: "C", text: "40 см²", isCorrect: true, order: 3 },
            { label: "D", text: "45 см²", isCorrect: false, order: 4 },
          ],
        },
      },
    }),
  ]);

  // Math profile questions (including matching and multiple)
  const mathQuestions = await Promise.all([
    prisma.question.create({
      data: {
        subjectId: subjectMap["math"],
        text: "Решите уравнение: 2x² - 8 = 0",
        type: "single",
        points: 1,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "x = ±2", isCorrect: true, order: 1 },
            { label: "B", text: "x = ±4", isCorrect: false, order: 2 },
            { label: "C", text: "x = 2", isCorrect: false, order: 3 },
            { label: "D", text: "x = 4", isCorrect: false, order: 4 },
          ],
        },
      },
    }),
    // Multiple choice question
    prisma.question.create({
      data: {
        subjectId: subjectMap["math"],
        text: "Какие из следующих чисел являются простыми?",
        type: "multiple",
        points: 2,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "2", isCorrect: true, order: 1 },
            { label: "B", text: "4", isCorrect: false, order: 2 },
            { label: "C", text: "7", isCorrect: true, order: 3 },
            { label: "D", text: "9", isCorrect: false, order: 4 },
            { label: "E", text: "11", isCorrect: true, order: 5 },
            { label: "F", text: "15", isCorrect: false, order: 6 },
          ],
        },
      },
    }),
    // Matching question
    prisma.question.create({
      data: {
        subjectId: subjectMap["math"],
        text: "Установите соответствие между функцией и её производной:",
        type: "matching",
        points: 2,
        matchPairsCount: 2,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "f(x) = x²", matchLabel: "A", matchWith: "1", order: 1 },
            { label: "B", text: "f(x) = x³", matchLabel: "B", matchWith: "2", order: 2 },
            { label: "1", text: "f'(x) = 2x", isCorrect: true, order: 3 },
            { label: "2", text: "f'(x) = 3x²", isCorrect: true, order: 4 },
            { label: "3", text: "f'(x) = x", isCorrect: false, order: 5 },
            { label: "4", text: "f'(x) = 2x²", isCorrect: false, order: 6 },
          ],
        },
      },
    }),
  ]);

  // Physics questions
  const physicsQuestions = await Promise.all([
    prisma.question.create({
      data: {
        subjectId: subjectMap["physics"],
        text: "Какой закон описывает формула F = ma?",
        type: "single",
        points: 1,
        isStreakQuestion: true,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "Первый закон Ньютона", isCorrect: false, order: 1 },
            { label: "B", text: "Второй закон Ньютона", isCorrect: true, order: 2 },
            { label: "C", text: "Третий закон Ньютона", isCorrect: false, order: 3 },
            { label: "D", text: "Закон всемирного тяготения", isCorrect: false, order: 4 },
          ],
        },
      },
    }),
    prisma.question.create({
      data: {
        subjectId: subjectMap["physics"],
        text: "Чему равна скорость света в вакууме?",
        type: "single",
        points: 1,
        variantNumber: 1,
        options: {
          create: [
            { label: "A", text: "300 000 км/с", isCorrect: true, order: 1 },
            { label: "B", text: "150 000 км/с", isCorrect: false, order: 2 },
            { label: "C", text: "340 м/с", isCorrect: false, order: 3 },
            { label: "D", text: "1 000 000 км/с", isCorrect: false, order: 4 },
          ],
        },
      },
    }),
  ]);

  const totalQuestions =
    historyQuestions.length +
    historyContextQuestions.length +
    readingQuestions.length +
    mathLiteracyQuestions.length +
    mathQuestions.length +
    physicsQuestions.length;

  console.log(`Created ${totalQuestions} questions total`);

  // ==================== VIP CONTENT ====================
  console.log("Creating VIP content...");
  const vipContent = await Promise.all([
    prisma.vipContent.create({
      data: {
        subjectId: subjectMap["history_kz"],
        type: "date",
        title: "1465 год",
        content: "Образование Казахского ханства. Керей и Жанибек откочевали от Абулхаира.",
        importance: 3,
      },
    }),
    prisma.vipContent.create({
      data: {
        subjectId: subjectMap["history_kz"],
        type: "date",
        title: "1991 год",
        content: "16 декабря — День Независимости Республики Казахстан.",
        importance: 3,
      },
    }),
    prisma.vipContent.create({
      data: {
        subjectId: subjectMap["history_kz"],
        type: "term",
        title: "Жеты Жарғы",
        content: "Свод законов казахского права, принятый при хане Тауке в конце XVII века.",
        importance: 2,
      },
    }),
  ]);
  console.log(`Created ${vipContent.length} VIP content items`);

  // ==================== TESTS ====================
  console.log("Creating tests...");
  const mathPhysicsCombination = combinations.find((c) => c.code === "math-physics");

  const allQuestionIds = [
    ...historyQuestions.map((q) => q.id),
    ...historyContextQuestions.map((q) => q.id),
    ...readingQuestions.map((q) => q.id),
    ...mathLiteracyQuestions.map((q) => q.id),
    ...mathQuestions.map((q) => q.id),
    ...physicsQuestions.map((q) => q.id),
  ];

  // Free trial test
  const freeTest = await prisma.test.create({
    data: {
      title: "Пробный вариант ЕНТ",
      description: "Бесплатный пробный тест для ознакомления с платформой",
      combinationId: mathPhysicsCombination?.id,
      totalQuestions: allQuestionIds.length,
      timeMinutes: 60,
      maxScore: 20,
      price: 0,
      isFree: true,
      isPublished: true,
      isRandomized: true,
      testType: "ent",
      questions: {
        create: allQuestionIds.map((questionId, index) => ({
          questionId,
          order: index + 1,
        })),
      },
    },
  });
  console.log(`Created free test: ${freeTest.title}`);

  // ==================== DEMO USER ====================
  console.log("Creating demo user...");
  const hashedPassword = await bcrypt.hash("demo123456", 12);
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@entgo.kz" },
    update: {},
    create: {
      email: "demo@entgo.kz",
      name: "Демо Пользователь",
      password: hashedPassword,
      selectedCombinationId: mathPhysicsCombination?.id,
      streak: {
        create: {
          currentStreak: 5,
          maxStreak: 15,
          lastActivityAt: new Date(),
        },
      },
    },
  });
  console.log(`Created demo user: ${demoUser.email}`);

  console.log("\n✅ Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
