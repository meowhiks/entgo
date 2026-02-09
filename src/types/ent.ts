// ENT Test Types and Interfaces

// ==================== QUESTION TYPES ====================

export type QuestionType =
  | "single"           // Single choice (A,B,C,D) - 1 point
  | "multiple"         // Multiple choice (A,B,C,D,E,F) - 2 points
  | "matching"         // Matching pairs - 2 points
  | "context_image"    // Context with image/map - 1 point
  | "context_document" // Context with document - 1 point
  | "reading";         // Reading literacy - 1 point

export type ReadingDifficulty = "small" | "medium" | "large";

export type ContextType = "image" | "map" | "document";

export type SubjectType = "obligatory" | "profile";

export type TestStatus = "in_progress" | "completed" | "abandoned";

export type PurchaseType = "test" | "bundle" | "vip_subscription";

export type PurchaseStatus = "pending" | "completed" | "failed" | "refunded";

// ==================== ENT CONFIGURATION ====================

export interface ENTSubjectConfig {
  singleChoice: number;
  contextImage?: number;
  contextDocument?: number;
  multiple?: number;
  matching?: number;
  totalQuestions: number;
  maxPoints: number;
}

export const ENT_CONFIG = {
  // Regular ENT (non-creative)
  regular: {
    totalQuestions: 120,
    maxScore: 140,
    timeMinutes: 240,

    historyKz: {
      singleChoice: 10,
      contextImage: 5,
      contextDocument: 5,
      totalQuestions: 20,
      maxPoints: 20,
    },

    readingLiteracy: {
      texts: [
        { difficulty: "small" as ReadingDifficulty, questions: 2 },
        { difficulty: "medium" as ReadingDifficulty, questions: 3 },
        { difficulty: "large" as ReadingDifficulty, questions: 5 },
      ],
      totalQuestions: 10,
      maxPoints: 10,
    },

    mathLiteracy: {
      singleChoice: 10,
      totalQuestions: 10,
      maxPoints: 10,
    },

    profileSubject: {
      singleChoice: 25,
      contextQuestions: 5,
      matching: 5,
      multiple: 5,
      totalQuestions: 40,
      maxPoints: 50,
    },
  },

  // Creative ENT
  creative: {
    totalQuestions: 30,
    maxScore: 30,
    timeMinutes: 240,

    historyKz: {
      singleChoice: 20,
      totalQuestions: 20,
      maxPoints: 20,
    },

    readingLiteracy: {
      singleChoice: 10,
      totalQuestions: 10,
      maxPoints: 10,
    },
  },
} as const;

// ==================== SUBJECT COMBINATIONS ====================

export const SUBJECT_COMBINATIONS = [
  { code: "math-physics", name: "Математика + Физика", subjects: ["math", "physics"] },
  { code: "math-informatics", name: "Математика + Информатика", subjects: ["math", "informatics"] },
  { code: "math-geography", name: "Математика + География", subjects: ["math", "geography"] },
  { code: "biology-chemistry", name: "Биология + Химия", subjects: ["biology", "chemistry"] },
  { code: "biology-geography", name: "Биология + География", subjects: ["biology", "geography"] },
  { code: "foreign-worldhistory", name: "Иностранный язык + Всемирная история", subjects: ["foreign_lang", "world_history"] },
  { code: "geography-foreign", name: "География + Иностранный язык", subjects: ["geography", "foreign_lang"] },
  { code: "worldhistory-law", name: "Всемирная история + Основы права", subjects: ["world_history", "law"] },
  { code: "worldhistory-geography", name: "Всемирная история + География", subjects: ["world_history", "geography"] },
  { code: "kazakh-kazlit", name: "Казахский язык + Казахская литература", subjects: ["kazakh_lang", "kazakh_lit"] },
  { code: "russian-ruslit", name: "Русский язык + Русская литература", subjects: ["russian_lang", "russian_lit"] },
  { code: "chemistry-physics", name: "Химия + Физика", subjects: ["chemistry", "physics"] },
  { code: "creative", name: "Творческий экзамен", subjects: [], isCreative: true },
] as const;

// ==================== PRICING ====================

export const TEST_BUNDLE_PRICES = [
  { testsCount: 1, price: 350, name: "1 тест" },
  { testsCount: 2, price: 600, name: "2 теста" },
  { testsCount: 5, price: 1400, name: "5 тестов" },
  { testsCount: 10, price: 2500, name: "10 тестов" },
  { testsCount: 20, price: 4000, name: "20 тестов" },
] as const;

export const VIP_PACKAGE_PRICES = [
  { durationDays: 15, price: 1000, name: "15 дней VIP" },
  { durationDays: 30, price: 1400, name: "30 дней VIP" },
  { durationDays: 90, price: 3000, name: "90 дней VIP" },
  { durationDays: 180, price: 5000, name: "180 дней VIP" },
] as const;

// ==================== STREAK ====================

export const STREAK_CONFIG = {
  freeQuestionsPerDay: 10,
  vipQuestionsPerDay: 30,
  levels: [
    { name: "Новичок", minDays: 1, maxDays: 2 },
    { name: "Bronze", minDays: 3, maxDays: 6 },
    { name: "Silver", minDays: 7, maxDays: 14 },
    { name: "Gold", minDays: 15, maxDays: Infinity },
  ],
} as const;

// ==================== GENERATED TEST TYPES ====================

export interface GeneratedTestSection {
  subjectCode: string;
  subjectName: string;
  questions: GeneratedQuestion[];
  maxPoints: number;
  readingTexts?: GeneratedReadingText[];
  contextGroups?: GeneratedContextGroup[];
}

export interface GeneratedQuestion {
  id: string;
  text: string;
  imageUrl?: string | null;
  contextText?: string | null;
  type: QuestionType;
  points: number;
  options: GeneratedOption[];
  contextGroupId?: string | null;
  readingTextId?: string | null;
}

export interface GeneratedOption {
  id: string;
  label: string;
  text: string;
  imageUrl?: string | null;
  matchLabel?: string | null;
  matchWith?: string | null;
}

export interface GeneratedReadingText {
  id: string;
  title: string;
  content: string;
  difficulty: ReadingDifficulty;
}

export interface GeneratedContextGroup {
  id: string;
  title?: string | null;
  imageUrl?: string | null;
  documentText?: string | null;
  contextType: ContextType;
}

export interface GeneratedTest {
  sections: GeneratedTestSection[];
  totalQuestions: number;
  maxScore: number;
  timeMinutes: number;
  variantNumber: number;
  shuffleSeed: string;
}

// ==================== SCORING TYPES ====================

export interface SubjectScore {
  score: number;
  maxScore: number;
  correctCount: number;
  totalCount: number;
  percentage: number;
}

export interface TopicScore {
  topicId: string;
  topicName: string;
  subjectName: string;
  correctCount: number;
  totalCount: number;
  percentage: number;
  isWeak: boolean;
}

export interface TypeScore {
  type: QuestionType;
  typeName: string;
  correctCount: number;
  totalCount: number;
  percentage: number;
}

export interface WrongAnswer {
  questionNumber: number;
  questionId: string;
  questionText: string;
  topicName: string;
  subjectName: string;
  selectedAnswer: string[];
  correctAnswer: string[];
  explanation?: string;
}

export interface ScoringResult {
  totalScore: number;
  maxScore: number;
  percentage: number;
  correctCount: number;
  totalQuestions: number;
  timeSpentSeconds: number;
  averageTimePerQuestion: number;
  bySubject: Record<string, SubjectScore>;
  byTopic: TopicScore[];
  byType: TypeScore[];
  wrongAnswers: WrongAnswer[];
  recommendations: string[];
}

// ==================== API REQUEST/RESPONSE TYPES ====================

export interface GenerateTestRequest {
  combinationId?: string;
}

export interface GenerateTestResponse {
  attemptId: string;
  watermarkId: string;
  variantNumber: number;
  test: {
    id: string;
    title: string;
    timeMinutes: number;
    maxScore: number;
    totalQuestions: number;
  };
  sections: GeneratedTestSection[];
}

export interface SubmitTestRequest {
  attemptId: string;
  answers: Record<string, string[]>; // questionId -> selected options
  timeSpentSeconds: number;
  isComplete: boolean;
}

export interface SubmitTestResponse {
  score: number;
  maxScore: number;
  percentage: number;
  correctAnswers: number;
  totalQuestions: number;
  timeSpentMinutes: number;
  bySubject: Record<string, SubjectScore>;
  byTopic?: TopicScore[]; // VIP only
  byType: TypeScore[];
  wrongAnswers: WrongAnswer[];
  recommendations?: string[]; // VIP only
  canDownloadPdf: boolean;
}

export interface DetailedAnalyticsResponse {
  attempt: {
    id: string;
    score: number;
    maxScore: number;
    percentage: number;
    timeSpentMinutes: number;
    averageTimePerQuestion: number;
    completedAt: string;
  };
  bySubject: SubjectScore[];
  byTopic: TopicScore[];
  byType: TypeScore[];
  wrongAnswers: WrongAnswer[];
  recommendations: string[];
  canDownloadPdf: boolean;
}

// ==================== HELPER TYPES ====================

export interface QuestionWithOptions {
  id: string;
  subjectId: string;
  topicId: string | null;
  text: string;
  type: QuestionType;
  points: number;
  options: {
    id: string;
    label: string;
    text: string;
    isCorrect: boolean;
    matchWith?: string | null;
  }[];
  topic?: {
    id: string;
    name: string;
  } | null;
  subject: {
    id: string;
    name: string;
    code: string;
  };
}

export interface AnswerInput {
  questionId: string;
  selectedOptions: string[];
}
