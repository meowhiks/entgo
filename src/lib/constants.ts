// Application Constants

// ==================== ENT TEST STRUCTURE ====================

export const ENT_STRUCTURE = {
  regular: {
    totalQuestions: 120,
    maxScore: 140,
    timeMinutes: 240,
    variantsCount: 20,

    subjects: {
      history_kz: {
        code: "history_kz",
        name: "История Казахстана",
        structure: {
          singleChoice: { count: 10, pointsEach: 1 },
          contextImage: { count: 5, pointsEach: 1 },
          contextDocument: { count: 5, pointsEach: 1 },
        },
        totalQuestions: 20,
        maxPoints: 20,
      },
      reading_literacy: {
        code: "reading_literacy",
        name: "Грамотность чтения",
        structure: {
          smallText: { questions: 2, pointsEach: 1 },
          mediumText: { questions: 3, pointsEach: 1 },
          largeText: { questions: 5, pointsEach: 1 },
        },
        totalQuestions: 10,
        maxPoints: 10,
      },
      math_literacy: {
        code: "math_literacy",
        name: "Математическая грамотность",
        structure: {
          singleChoice: { count: 10, pointsEach: 1 },
        },
        totalQuestions: 10,
        maxPoints: 10,
      },
      profile: {
        structure: {
          singleChoice: { count: 25, pointsEach: 1 },
          context: { count: 5, pointsEach: 1 },
          matching: { count: 5, pointsEach: 2 },
          multiple: { count: 5, pointsEach: 2 },
        },
        totalQuestions: 40,
        maxPoints: 50,
      },
    },
  },

  creative: {
    totalQuestions: 30,
    maxScore: 30,
    timeMinutes: 240,
    variantsCount: 20,

    subjects: {
      history_kz: {
        code: "history_kz",
        name: "История Казахстана",
        structure: {
          singleChoice: { count: 20, pointsEach: 1 },
        },
        totalQuestions: 20,
        maxPoints: 20,
      },
      reading_literacy: {
        code: "reading_literacy",
        name: "Грамотность чтения",
        structure: {
          singleChoice: { count: 10, pointsEach: 1 },
        },
        totalQuestions: 10,
        maxPoints: 10,
      },
    },
  },
} as const;

// ==================== OBLIGATORY SUBJECTS ====================

export const OBLIGATORY_SUBJECTS = [
  {
    code: "history_kz",
    name: "История Казахстана",
    nameKz: "Қазақстан тарихы",
    order: 1,
  },
  {
    code: "reading_literacy",
    name: "Грамотность чтения",
    nameKz: "Оқу сауаттылығы",
    order: 2,
  },
  {
    code: "math_literacy",
    name: "Математическая грамотность",
    nameKz: "Математикалық сауаттылық",
    order: 3,
  },
] as const;

// ==================== PROFILE SUBJECTS ====================

export const PROFILE_SUBJECTS = [
  { code: "math", name: "Математика", nameKz: "Математика", order: 4 },
  { code: "physics", name: "Физика", nameKz: "Физика", order: 5 },
  { code: "chemistry", name: "Химия", nameKz: "Химия", order: 6 },
  { code: "biology", name: "Биология", nameKz: "Биология", order: 7 },
  { code: "geography", name: "География", nameKz: "География", order: 8 },
  { code: "informatics", name: "Информатика", nameKz: "Информатика", order: 9 },
  { code: "world_history", name: "Всемирная история", nameKz: "Дүниежүзі тарихы", order: 10 },
  { code: "foreign_lang", name: "Иностранный язык", nameKz: "Шет тілі", order: 11 },
  { code: "law", name: "Основы права", nameKz: "Құқық негіздері", order: 12 },
  { code: "kazakh_lang", name: "Казахский язык", nameKz: "Қазақ тілі", order: 13 },
  { code: "kazakh_lit", name: "Казахская литература", nameKz: "Қазақ әдебиеті", order: 14 },
  { code: "russian_lang", name: "Русский язык", nameKz: "Орыс тілі", order: 15 },
  { code: "russian_lit", name: "Русская литература", nameKz: "Орыс әдебиеті", order: 16 },
] as const;

// ==================== SUBJECT COMBINATIONS ====================

export const SUBJECT_COMBINATIONS = [
  {
    code: "math-physics",
    name: "Математика + Физика",
    subjects: ["math", "physics"],
    isCreative: false,
  },
  {
    code: "math-informatics",
    name: "Математика + Информатика",
    subjects: ["math", "informatics"],
    isCreative: false,
  },
  {
    code: "math-geography",
    name: "Математика + География",
    subjects: ["math", "geography"],
    isCreative: false,
  },
  {
    code: "biology-chemistry",
    name: "Биология + Химия",
    subjects: ["biology", "chemistry"],
    isCreative: false,
  },
  {
    code: "biology-geography",
    name: "Биология + География",
    subjects: ["biology", "geography"],
    isCreative: false,
  },
  {
    code: "foreign-worldhistory",
    name: "Иностранный язык + Всемирная история",
    subjects: ["foreign_lang", "world_history"],
    isCreative: false,
  },
  {
    code: "geography-foreign",
    name: "География + Иностранный язык",
    subjects: ["geography", "foreign_lang"],
    isCreative: false,
  },
  {
    code: "worldhistory-law",
    name: "Всемирная история + Основы права",
    subjects: ["world_history", "law"],
    isCreative: false,
  },
  {
    code: "worldhistory-geography",
    name: "Всемирная история + География",
    subjects: ["world_history", "geography"],
    isCreative: false,
  },
  {
    code: "kazakh-kazlit",
    name: "Казахский язык + Казахская литература",
    subjects: ["kazakh_lang", "kazakh_lit"],
    isCreative: false,
  },
  {
    code: "russian-ruslit",
    name: "Русский язык + Русская литература",
    subjects: ["russian_lang", "russian_lit"],
    isCreative: false,
  },
  {
    code: "chemistry-physics",
    name: "Химия + Физика",
    subjects: ["chemistry", "physics"],
    isCreative: false,
  },
  {
    code: "creative",
    name: "Творческий экзамен",
    subjects: [],
    isCreative: true,
  },
] as const;

// ==================== PRICING ====================

export const TEST_BUNDLES = [
  { testsCount: 1, price: 350, name: "1 тест" },
  { testsCount: 2, price: 600, name: "2 теста" },
  { testsCount: 5, price: 1400, name: "5 тестов" },
  { testsCount: 10, price: 2500, name: "10 тестов" },
  { testsCount: 20, price: 4000, name: "20 тестов" },
] as const;

export const VIP_PACKAGES = [
  {
    durationDays: 15,
    price: 1000,
    name: "15 дней VIP",
    features: [
      "Подробные разборы ответов",
      "Статистика по темам",
      "10 вопросов streak в день",
      "Рекомендации по подготовке",
    ],
  },
  {
    durationDays: 30,
    price: 1400,
    name: "30 дней VIP",
    features: [
      "Подробные разборы ответов",
      "Полная статистика",
      "30 вопросов streak в день",
      "PDF-отчёты",
      "Защита streak",
      "Топ-даты и термины",
    ],
  },
  {
    durationDays: 90,
    price: 3000,
    name: "90 дней VIP",
    features: [
      "Все функции VIP",
      "Персональные рекомендации",
      "Полная история тестов",
      "Приоритетная поддержка",
    ],
  },
  {
    durationDays: 180,
    price: 5000,
    name: "180 дней VIP",
    features: [
      "Все функции VIP",
      "Максимальная экономия",
      "Полный доступ на полгода",
    ],
  },
] as const;

// ==================== STREAK ====================

export const STREAK_CONFIG = {
  freeQuestionsPerDay: 10,
  vipQuestionsPerDay: 30,
  protectionsPerMonth: 3,

  levels: [
    { name: "Новичок", minDays: 1, maxDays: 2, icon: "🌱" },
    { name: "Bronze", minDays: 3, maxDays: 6, icon: "🥉" },
    { name: "Silver", minDays: 7, maxDays: 14, icon: "🥈" },
    { name: "Gold", minDays: 15, maxDays: Infinity, icon: "🥇" },
  ],
} as const;

// ==================== QUESTION TYPES ====================

export const QUESTION_TYPES = {
  single: {
    name: "Один правильный ответ",
    options: ["A", "B", "C", "D"],
    points: 1,
  },
  multiple: {
    name: "Несколько правильных ответов",
    options: ["A", "B", "C", "D", "E", "F"],
    minCorrect: 1,
    maxCorrect: 3,
    points: 2,
  },
  matching: {
    name: "Соответствие",
    pairs: 2,
    points: 2,
  },
  context_image: {
    name: "Контекстное задание (изображение)",
    options: ["A", "B", "C", "D"],
    points: 1,
  },
  context_document: {
    name: "Контекстное задание (документ)",
    options: ["A", "B", "C", "D"],
    points: 1,
  },
  reading: {
    name: "Грамотность чтения",
    options: ["A", "B", "C", "D"],
    points: 1,
  },
} as const;

// ==================== READING TEXT DIFFICULTIES ====================

export const READING_DIFFICULTIES = {
  small: {
    name: "Маленький текст",
    questionsCount: 2,
    wordCountRange: [100, 200],
  },
  medium: {
    name: "Средний текст",
    questionsCount: 3,
    wordCountRange: [200, 400],
  },
  large: {
    name: "Большой текст",
    questionsCount: 5,
    wordCountRange: [400, 600],
  },
} as const;

// ==================== VIP FEATURES ====================

export const VIP_FEATURES = [
  "Подробные разборы неправильных ответов",
  "Полная статистика по предметам и темам",
  "Персональные рекомендации по подготовке",
  "PDF-отчёты по результатам каждого теста",
  "Расширенный режим streak (до 30 вопросов в день)",
  "Защита streak (возможность пропустить 1 день)",
  "Доступ к топ-датам и терминам",
  "Полная история результатов тестирования",
] as const;

// ==================== WEAK TOPIC THRESHOLD ====================

export const WEAK_TOPIC_THRESHOLD = 50; // percentage below which topic is considered weak
