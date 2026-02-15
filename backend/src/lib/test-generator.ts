// ENT Test Generator

import { prisma } from "./prisma";
import { ENT_STRUCTURE } from "./constants";
import {
  generateId,
  shuffleWithSeed,
  generateVariantNumber,
  pickRandom,
} from "./utils";
import type {
  GeneratedTest,
  GeneratedTestSection,
  GeneratedQuestion,
  GeneratedOption,
  GeneratedReadingText,
  GeneratedContextGroup,
} from "../types/ent";

/**
 * Generate a full ENT test based on combination
 */
export async function generateENTTest(
  combinationId: string,
  variantNumber?: number
): Promise<GeneratedTest> {
  // Get combination with subjects
  const combination = await prisma.subjectCombination.findUnique({
    where: { id: combinationId },
    include: {
      subjects: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!combination) {
    throw new Error("Комбинация предметов не найдена");
  }

  const variant = variantNumber || generateVariantNumber();
  const shuffleSeed = generateId();

  if (combination.isCreative) {
    return generateCreativeTest(variant, shuffleSeed);
  }

  return generateRegularTest(combination, variant, shuffleSeed);
}

/**
 * Generate regular (non-creative) ENT test
 */
async function generateRegularTest(
  combination: {
    id: string;
    subjects: Array<{
      id: string;
      code: string;
      name: string;
      isObligatory: boolean;
    }>;
  },
  variant: number,
  shuffleSeed: string
): Promise<GeneratedTest> {
  const sections: GeneratedTestSection[] = [];
  const config = ENT_STRUCTURE.regular;

  // 1. История Казахстана (20 questions, 20 points)
  const historySection = await generateHistorySection(variant, shuffleSeed);
  sections.push(historySection);

  // 2. Грамотность чтения (10 questions, 10 points)
  const readingSection = await generateReadingSection(variant, shuffleSeed);
  sections.push(readingSection);

  // 3. Математическая грамотность (10 questions, 10 points)
  const mathSection = await generateMathLiteracySection(variant, shuffleSeed);
  sections.push(mathSection);

  // 4-5. Profile subjects (40 questions each, 50 points each)
  const profileSubjects = combination.subjects.filter((s) => !s.isObligatory);

  for (let i = 0; i < profileSubjects.length && i < 2; i++) {
    const subject = profileSubjects[i];
    const profileSection = await generateProfileSection(
      subject.id,
      subject.code,
      subject.name,
      variant,
      `${shuffleSeed}-profile${i + 1}`
    );
    sections.push(profileSection);
  }

  return {
    sections,
    totalQuestions: config.totalQuestions,
    maxScore: config.maxScore,
    timeMinutes: config.timeMinutes,
    variantNumber: variant,
    shuffleSeed,
  };
}

/**
 * Generate creative ENT test (only history + reading)
 */
async function generateCreativeTest(
  variant: number,
  shuffleSeed: string
): Promise<GeneratedTest> {
  const sections: GeneratedTestSection[] = [];
  const config = ENT_STRUCTURE.creative;

  // 1. История Казахстана (20 single choice questions)
  const historySection = await generateCreativeHistorySection(
    variant,
    shuffleSeed
  );
  sections.push(historySection);

  // 2. Грамотность чтения (10 questions)
  const readingSection = await generateCreativeReadingSection(
    variant,
    shuffleSeed
  );
  sections.push(readingSection);

  return {
    sections,
    totalQuestions: config.totalQuestions,
    maxScore: config.maxScore,
    timeMinutes: config.timeMinutes,
    variantNumber: variant,
    shuffleSeed,
  };
}

/**
 * Generate History of Kazakhstan section (regular)
 * 10 single + 5 context_image + 5 context_document = 20 questions
 */
async function generateHistorySection(
  variant: number,
  shuffleSeed: string
): Promise<GeneratedTestSection> {
  const subject = await prisma.subject.findUnique({
    where: { code: "history_kz" },
  });

  if (!subject) {
    throw new Error("Предмет 'История Казахстана' не найден");
  }

  const questions: GeneratedQuestion[] = [];

  // 10 single choice questions
  const singleQuestions = await prisma.question.findMany({
    where: {
      subjectId: subject.id,
      type: "single",
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: {
      options: { orderBy: { order: "asc" } },
    },
    take: 10,
  });
  questions.push(...mapQuestions(singleQuestions));

  // 5 context_image questions (from context groups with images)
  const imageContextGroups = await prisma.contextGroup.findMany({
    where: {
      subjectId: subject.id,
      contextType: { in: ["image", "map"] },
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: {
      questions: {
        include: { options: { orderBy: { order: "asc" } } },
        take: 5,
      },
    },
    take: 1,
  });

  for (const group of imageContextGroups) {
    questions.push(...mapQuestions(group.questions));
  }

  // Fill remaining if needed
  const imageCount = questions.filter((q) => q.type === "context_image").length;
  if (imageCount < 5) {
    const moreImageQuestions = await prisma.question.findMany({
      where: {
        subjectId: subject.id,
        type: "context_image",
        id: { notIn: questions.map((q) => q.id) },
      },
      include: { options: { orderBy: { order: "asc" } } },
      take: 5 - imageCount,
    });
    questions.push(...mapQuestions(moreImageQuestions));
  }

  // 5 context_document questions
  const docContextGroups = await prisma.contextGroup.findMany({
    where: {
      subjectId: subject.id,
      contextType: "document",
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: {
      questions: {
        include: { options: { orderBy: { order: "asc" } } },
        take: 5,
      },
    },
    take: 1,
  });

  for (const group of docContextGroups) {
    questions.push(...mapQuestions(group.questions));
  }

  // Fill remaining if needed
  const docCount = questions.filter((q) => q.type === "context_document").length;
  if (docCount < 5) {
    const moreDocQuestions = await prisma.question.findMany({
      where: {
        subjectId: subject.id,
        type: "context_document",
        id: { notIn: questions.map((q) => q.id) },
      },
      include: { options: { orderBy: { order: "asc" } } },
      take: 5 - docCount,
    });
    questions.push(...mapQuestions(moreDocQuestions));
  }

  // Shuffle questions within section
  const shuffledQuestions = shuffleWithSeed(questions, `${shuffleSeed}-history`);

  return {
    subjectCode: "history_kz",
    subjectName: "История Казахстана",
    questions: shuffledQuestions.slice(0, 20),
    maxPoints: 20,
  };
}

/**
 * Generate Reading Literacy section
 * 3 texts: small (2 questions), medium (3 questions), large (5 questions)
 */
async function generateReadingSection(
  variant: number,
  shuffleSeed: string
): Promise<GeneratedTestSection> {
  const subject = await prisma.subject.findUnique({
    where: { code: "reading_literacy" },
  });

  if (!subject) {
    throw new Error("Предмет 'Грамотность чтения' не найден");
  }

  const questions: GeneratedQuestion[] = [];
  const readingTexts: GeneratedReadingText[] = [];

  // Small text (2 questions)
  const smallText = await prisma.readingText.findFirst({
    where: {
      subjectId: subject.id,
      difficulty: "small",
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: {
      questions: {
        include: { options: { orderBy: { order: "asc" } } },
        take: 2,
      },
    },
  });

  if (smallText) {
    readingTexts.push({
      id: smallText.id,
      title: smallText.title,
      content: smallText.content,
      difficulty: "small",
    });
    questions.push(...mapQuestions(smallText.questions));
  }

  // Medium text (3 questions)
  const mediumText = await prisma.readingText.findFirst({
    where: {
      subjectId: subject.id,
      difficulty: "medium",
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: {
      questions: {
        include: { options: { orderBy: { order: "asc" } } },
        take: 3,
      },
    },
  });

  if (mediumText) {
    readingTexts.push({
      id: mediumText.id,
      title: mediumText.title,
      content: mediumText.content,
      difficulty: "medium",
    });
    questions.push(...mapQuestions(mediumText.questions));
  }

  // Large text (5 questions)
  const largeText = await prisma.readingText.findFirst({
    where: {
      subjectId: subject.id,
      difficulty: "large",
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: {
      questions: {
        include: { options: { orderBy: { order: "asc" } } },
        take: 5,
      },
    },
  });

  if (largeText) {
    readingTexts.push({
      id: largeText.id,
      title: largeText.title,
      content: largeText.content,
      difficulty: "large",
    });
    questions.push(...mapQuestions(largeText.questions));
  }

  // Fill with random questions if not enough
  if (questions.length < 10) {
    const moreQuestions = await prisma.question.findMany({
      where: {
        subjectId: subject.id,
        id: { notIn: questions.map((q) => q.id) },
      },
      include: { options: { orderBy: { order: "asc" } } },
      take: 10 - questions.length,
    });
    questions.push(...mapQuestions(moreQuestions));
  }

  return {
    subjectCode: "reading_literacy",
    subjectName: "Грамотность чтения",
    questions: questions.slice(0, 10),
    maxPoints: 10,
    readingTexts,
  };
}

/**
 * Generate Math Literacy section
 * 10 single choice questions
 */
async function generateMathLiteracySection(
  variant: number,
  shuffleSeed: string
): Promise<GeneratedTestSection> {
  const subject = await prisma.subject.findUnique({
    where: { code: "math_literacy" },
  });

  if (!subject) {
    throw new Error("Предмет 'Математическая грамотность' не найден");
  }

  const questionsRaw = await prisma.question.findMany({
    where: {
      subjectId: subject.id,
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: { options: { orderBy: { order: "asc" } } },
    take: 10,
  });

  const questions = mapQuestions(questionsRaw);
  const shuffledQuestions = shuffleWithSeed(questions, `${shuffleSeed}-math`);

  return {
    subjectCode: "math_literacy",
    subjectName: "Математическая грамотность",
    questions: shuffledQuestions.slice(0, 10),
    maxPoints: 10,
  };
}

/**
 * Generate Profile Subject section
 * 25 single + 5 context + 5 matching + 5 multiple = 40 questions, 50 points
 */
async function generateProfileSection(
  subjectId: string,
  subjectCode: string,
  subjectName: string,
  variant: number,
  shuffleSeed: string
): Promise<GeneratedTestSection> {
  const questions: GeneratedQuestion[] = [];
  const contextGroups: GeneratedContextGroup[] = [];

  // 25 single choice questions (25 points)
  const singleQuestions = await prisma.question.findMany({
    where: {
      subjectId,
      type: "single",
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: { options: { orderBy: { order: "asc" } } },
    take: 25,
  });
  questions.push(...mapQuestions(singleQuestions));

  // 5 context questions (5 points)
  const contextQuestions = await prisma.question.findMany({
    where: {
      subjectId,
      type: { in: ["context_image", "context_document"] },
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: {
      options: { orderBy: { order: "asc" } },
      contextGroup: true,
    },
    take: 5,
  });

  for (const q of contextQuestions) {
    questions.push(mapQuestion(q));
    if (q.contextGroup && !contextGroups.find((g) => g.id === q.contextGroup!.id)) {
      contextGroups.push({
        id: q.contextGroup.id,
        title: q.contextGroup.title,
        imageUrl: q.contextGroup.imageUrl,
        documentText: q.contextGroup.documentText,
        contextType: q.contextGroup.contextType as "image" | "map" | "document",
      });
    }
  }

  // 5 matching questions (10 points, 2 each)
  const matchingQuestions = await prisma.question.findMany({
    where: {
      subjectId,
      type: "matching",
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: { options: { orderBy: { order: "asc" } } },
    take: 5,
  });
  questions.push(...mapQuestions(matchingQuestions));

  // 5 multiple choice questions (10 points, 2 each)
  const multipleQuestions = await prisma.question.findMany({
    where: {
      subjectId,
      type: "multiple",
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: { options: { orderBy: { order: "asc" } } },
    take: 5,
  });
  questions.push(...mapQuestions(multipleQuestions));

  // Shuffle questions
  const shuffledQuestions = shuffleWithSeed(questions, shuffleSeed);

  return {
    subjectCode,
    subjectName,
    questions: shuffledQuestions.slice(0, 40),
    maxPoints: 50,
    contextGroups,
  };
}

/**
 * Generate creative history section (20 single choice only)
 */
async function generateCreativeHistorySection(
  variant: number,
  shuffleSeed: string
): Promise<GeneratedTestSection> {
  const subject = await prisma.subject.findUnique({
    where: { code: "history_kz" },
  });

  if (!subject) {
    throw new Error("Предмет 'История Казахстана' не найден");
  }

  const questionsRaw = await prisma.question.findMany({
    where: {
      subjectId: subject.id,
      type: "single",
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: { options: { orderBy: { order: "asc" } } },
    take: 20,
  });

  const questions = mapQuestions(questionsRaw);
  const shuffledQuestions = shuffleWithSeed(
    questions,
    `${shuffleSeed}-creative-history`
  );

  return {
    subjectCode: "history_kz",
    subjectName: "История Казахстана",
    questions: shuffledQuestions.slice(0, 20),
    maxPoints: 20,
  };
}

/**
 * Generate creative reading section (10 single choice)
 */
async function generateCreativeReadingSection(
  variant: number,
  shuffleSeed: string
): Promise<GeneratedTestSection> {
  const subject = await prisma.subject.findUnique({
    where: { code: "reading_literacy" },
  });

  if (!subject) {
    throw new Error("Предмет 'Грамотность чтения' не найден");
  }

  const questionsRaw = await prisma.question.findMany({
    where: {
      subjectId: subject.id,
      OR: [{ variantNumber: variant }, { variantNumber: null }],
    },
    include: { options: { orderBy: { order: "asc" } } },
    take: 10,
  });

  const questions = mapQuestions(questionsRaw);
  const shuffledQuestions = shuffleWithSeed(
    questions,
    `${shuffleSeed}-creative-reading`
  );

  return {
    subjectCode: "reading_literacy",
    subjectName: "Грамотность чтения",
    questions: shuffledQuestions.slice(0, 10),
    maxPoints: 10,
  };
}

/**
 * Map database question to generated question format
 */
function mapQuestion(q: {
  id: string;
  text: string;
  imageUrl: string | null;
  contextText: string | null;
  type: string;
  points: number;
  contextGroupId: string | null;
  readingTextId: string | null;
  options: Array<{
    id: string;
    label: string;
    text: string;
    imageUrl: string | null;
    matchLabel: string | null;
    matchWith: string | null;
  }>;
}): GeneratedQuestion {
  return {
    id: q.id,
    text: q.text,
    imageUrl: q.imageUrl,
    contextText: q.contextText,
    type: q.type as GeneratedQuestion["type"],
    points: q.points,
    contextGroupId: q.contextGroupId,
    readingTextId: q.readingTextId,
    options: q.options.map((o) => ({
      id: o.id,
      label: o.label,
      text: o.text,
      imageUrl: o.imageUrl,
      matchLabel: o.matchLabel,
      matchWith: o.matchWith,
    })),
  };
}

/**
 * Map multiple questions
 */
function mapQuestions(
  questions: Array<Parameters<typeof mapQuestion>[0]>
): GeneratedQuestion[] {
  return questions.map(mapQuestion);
}

/**
 * Get all questions for a test attempt (for saving order)
 */
export function getQuestionIds(test: GeneratedTest): string[] {
  const ids: string[] = [];
  for (const section of test.sections) {
    for (const question of section.questions) {
      ids.push(question.id);
    }
  }
  return ids;
}

/**
 * Recreate test from saved question order (for resuming)
 */
export async function recreateTestFromOrder(
  questionIds: string[],
  combinationId: string
): Promise<GeneratedTest> {
  const combination = await prisma.subjectCombination.findUnique({
    where: { id: combinationId },
  });

  if (!combination) {
    throw new Error("Комбинация предметов не найдена");
  }

  const questions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    include: {
      options: { orderBy: { order: "asc" } },
      subject: true,
    },
  });

  // Group by subject
  const bySubject: Record<string, GeneratedQuestion[]> = {};
  const subjectNames: Record<string, string> = {};

  for (const qId of questionIds) {
    const q = questions.find((x) => x.id === qId);
    if (!q) continue;

    const code = q.subject.code;
    if (!bySubject[code]) {
      bySubject[code] = [];
      subjectNames[code] = q.subject.name;
    }
    bySubject[code].push(mapQuestion(q));
  }

  // Create sections
  const sections: GeneratedTestSection[] = [];
  for (const code in bySubject) {
    const qs = bySubject[code];
    const maxPoints = qs.reduce((sum, q) => sum + q.points, 0);
    sections.push({
      subjectCode: code,
      subjectName: subjectNames[code],
      questions: qs,
      maxPoints,
    });
  }

  return {
    sections,
    totalQuestions: questionIds.length,
    maxScore: combination.maxScore,
    timeMinutes: combination.timeMinutes,
    variantNumber: 0,
    shuffleSeed: "",
  };
}
