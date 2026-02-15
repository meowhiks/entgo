// Scoring Logic for ENT Tests

import { WEAK_TOPIC_THRESHOLD } from "./constants";
import { calculatePercentage, getQuestionTypeName, parseJSON } from "./utils";
import type {
  QuestionType,
  ScoringResult,
  SubjectScore,
  TopicScore,
  TypeScore,
  WrongAnswer,
  QuestionWithOptions,
} from "../types/ent";

interface AnswerData {
  questionId: string;
  selectedOptions: string[];
  timeSpentSeconds: number;
}

interface QuestionData {
  id: string;
  subjectId: string;
  topicId: string | null;
  text: string;
  type: string;
  points: number;
  explanation?: string | null;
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

/**
 * Calculate points for a single question based on type and selected options
 */
export function calculateQuestionPoints(
  question: QuestionData,
  selectedOptions: string[]
): { points: number; isCorrect: boolean } {
  const correctLabels = question.options
    .filter((o) => o.isCorrect)
    .map((o) => o.label);

  switch (question.type) {
    case "single":
    case "context_image":
    case "context_document":
    case "reading": {
      // 1 point for exact match
      if (selectedOptions.length !== 1) {
        return { points: 0, isCorrect: false };
      }
      const isCorrect = correctLabels.includes(selectedOptions[0]);
      return { points: isCorrect ? 1 : 0, isCorrect };
    }

    case "multiple": {
      // 2 points for all correct answers selected, no incorrect ones
      const sortedSelected = [...selectedOptions].sort();
      const sortedCorrect = [...correctLabels].sort();

      const isCorrect =
        JSON.stringify(sortedSelected) === JSON.stringify(sortedCorrect);
      return { points: isCorrect ? 2 : 0, isCorrect };
    }

    case "matching": {
      // Up to 2 points (1 point per correct pair)
      let correctPairs = 0;

      for (const selection of selectedOptions) {
        // Format: "A:1" or "B:2" (label:matchWith)
        const [label, matchWith] = selection.split(":");
        const option = question.options.find((o) => o.label === label);

        if (option && option.matchWith === matchWith) {
          correctPairs++;
        }
      }

      const points = Math.min(correctPairs, 2);
      const isCorrect = points === 2;
      return { points, isCorrect };
    }

    default:
      return { points: 0, isCorrect: false };
  }
}

/**
 * Get correct answers for a question
 */
export function getCorrectAnswers(question: QuestionData): string[] {
  if (question.type === "matching") {
    return question.options
      .filter((o) => o.matchWith)
      .map((o) => `${o.label}:${o.matchWith}`);
  }

  return question.options.filter((o) => o.isCorrect).map((o) => o.label);
}

/**
 * Calculate full test score with analytics
 */
export function calculateTestScore(
  answers: AnswerData[],
  questions: QuestionData[],
  isVip: boolean = false
): ScoringResult {
  let totalScore = 0;
  let correctCount = 0;
  let totalTimeSpent = 0;

  const bySubject: Record<string, SubjectScore> = {};
  const byTopic: Map<string, TopicScore> = new Map();
  const byType: Record<string, TypeScore> = {};
  const wrongAnswers: WrongAnswer[] = [];

  // Create a map for quick question lookup
  const questionMap = new Map(questions.map((q) => [q.id, q]));

  // Process each answer
  for (let i = 0; i < answers.length; i++) {
    const answer = answers[i];
    const question = questionMap.get(answer.questionId);

    if (!question) continue;

    const { points, isCorrect } = calculateQuestionPoints(
      question,
      answer.selectedOptions
    );

    totalScore += points;
    totalTimeSpent += answer.timeSpentSeconds;
    if (isCorrect) correctCount++;

    // Track by subject
    const subjectId = question.subject.code;
    if (!bySubject[subjectId]) {
      bySubject[subjectId] = {
        score: 0,
        maxScore: 0,
        correctCount: 0,
        totalCount: 0,
        percentage: 0,
      };
    }
    bySubject[subjectId].score += points;
    bySubject[subjectId].maxScore += question.points;
    bySubject[subjectId].totalCount++;
    if (isCorrect) bySubject[subjectId].correctCount++;

    // Track by topic
    if (question.topic) {
      const topicKey = question.topic.id;
      if (!byTopic.has(topicKey)) {
        byTopic.set(topicKey, {
          topicId: question.topic.id,
          topicName: question.topic.name,
          subjectName: question.subject.name,
          correctCount: 0,
          totalCount: 0,
          percentage: 0,
          isWeak: false,
        });
      }
      const topicScore = byTopic.get(topicKey)!;
      topicScore.totalCount++;
      if (isCorrect) topicScore.correctCount++;
    }

    // Track by question type
    const questionType = question.type as QuestionType;
    if (!byType[questionType]) {
      byType[questionType] = {
        type: questionType,
        typeName: getQuestionTypeName(questionType),
        correctCount: 0,
        totalCount: 0,
        percentage: 0,
      };
    }
    byType[questionType].totalCount++;
    if (isCorrect) byType[questionType].correctCount++;

    // Track wrong answers
    if (!isCorrect) {
      wrongAnswers.push({
        questionNumber: i + 1,
        questionId: question.id,
        questionText: question.text,
        topicName: question.topic?.name || "Без темы",
        subjectName: question.subject.name,
        selectedAnswer: answer.selectedOptions,
        correctAnswer: getCorrectAnswers(question),
        explanation: isVip ? (question.explanation || undefined) : undefined,
      });
    }
  }

  // Calculate percentages for subjects
  for (const key in bySubject) {
    bySubject[key].percentage = calculatePercentage(
      bySubject[key].score,
      bySubject[key].maxScore
    );
  }

  // Calculate percentages for topics and mark weak ones
  const topicScores: TopicScore[] = [];
  byTopic.forEach((score) => {
    score.percentage = calculatePercentage(score.correctCount, score.totalCount);
    score.isWeak = score.percentage < WEAK_TOPIC_THRESHOLD;
    topicScores.push(score);
  });

  // Sort topics by percentage (weakest first)
  topicScores.sort((a, b) => a.percentage - b.percentage);

  // Calculate percentages for types
  const typeScores: TypeScore[] = [];
  for (const key in byType) {
    byType[key].percentage = calculatePercentage(
      byType[key].correctCount,
      byType[key].totalCount
    );
    typeScores.push(byType[key]);
  }

  // Calculate totals
  const maxScore = questions.reduce((sum, q) => sum + q.points, 0);
  const percentage = calculatePercentage(totalScore, maxScore);
  const averageTimePerQuestion =
    questions.length > 0 ? Math.round(totalTimeSpent / questions.length) : 0;

  // Generate recommendations based on weak areas
  const recommendations = generateRecommendations(
    bySubject,
    topicScores,
    typeScores,
    isVip
  );

  return {
    totalScore,
    maxScore,
    percentage,
    correctCount,
    totalQuestions: questions.length,
    timeSpentSeconds: totalTimeSpent,
    averageTimePerQuestion,
    bySubject,
    byTopic: topicScores,
    byType: typeScores,
    wrongAnswers,
    recommendations,
  };
}

/**
 * Generate recommendations based on scoring results
 */
function generateRecommendations(
  bySubject: Record<string, SubjectScore>,
  topicScores: TopicScore[],
  typeScores: TypeScore[],
  isVip: boolean
): string[] {
  const recommendations: string[] = [];

  // Find weak subjects (below 50%)
  const weakSubjects = Object.entries(bySubject)
    .filter(([, score]) => score.percentage < 50)
    .map(([code]) => code);

  if (weakSubjects.length > 0) {
    recommendations.push(
      `Обратите внимание на предметы с низким результатом. Рекомендуем дополнительную практику.`
    );
  }

  // Find weak topics
  const weakTopics = topicScores.filter((t) => t.isWeak).slice(0, 5);
  if (weakTopics.length > 0 && isVip) {
    const topicNames = weakTopics.map((t) => t.topicName).join(", ");
    recommendations.push(
      `Слабые темы: ${topicNames}. Рекомендуем повторить теорию и решить больше задач по этим темам.`
    );
  }

  // Check question types
  const weakTypes = typeScores.filter((t) => t.percentage < 50);
  if (weakTypes.length > 0) {
    for (const type of weakTypes) {
      switch (type.type) {
        case "matching":
          recommendations.push(
            "Задания на соответствие требуют внимательности. Практикуйте установление связей между понятиями."
          );
          break;
        case "multiple":
          recommendations.push(
            "В заданиях с несколькими ответами важно не пропустить все правильные варианты. Читайте внимательно все опции."
          );
          break;
        case "context_image":
        case "context_document":
          recommendations.push(
            "Контекстные задания требуют анализа материала. Уделите время внимательному изучению изображений и текстов."
          );
          break;
      }
    }
  }

  // General recommendations based on score
  const avgPercentage =
    Object.values(bySubject).reduce((sum, s) => sum + s.percentage, 0) /
    Object.keys(bySubject).length;

  if (avgPercentage >= 80) {
    recommendations.push(
      "Отличный результат! Продолжайте в том же духе и поддерживайте регулярную практику."
    );
  } else if (avgPercentage >= 60) {
    recommendations.push(
      "Хороший результат! Сосредоточьтесь на слабых местах для улучшения."
    );
  } else if (avgPercentage >= 40) {
    recommendations.push(
      "Есть над чем работать. Рекомендуем систематическое повторение материала и регулярную практику."
    );
  } else {
    recommendations.push(
      "Рекомендуем начать с базовых тем и постепенно переходить к более сложным. Ежедневная практика поможет улучшить результат."
    );
  }

  return recommendations;
}

/**
 * Calculate subject scores from answers (for saving to attempt)
 */
export function calculateSubjectScoresJSON(
  answers: AnswerData[],
  questions: QuestionData[]
): string {
  const result = calculateTestScore(answers, questions, false);
  return JSON.stringify(result.bySubject);
}

/**
 * Parse subject scores from JSON
 */
export function parseSubjectScores(
  json: string | null
): Record<string, SubjectScore> | null {
  return parseJSON<Record<string, SubjectScore> | null>(json, null);
}

/**
 * Calculate quick score (just total, without full analytics)
 */
export function calculateQuickScore(
  answers: AnswerData[],
  questions: QuestionData[]
): { totalScore: number; correctCount: number; maxScore: number } {
  let totalScore = 0;
  let correctCount = 0;
  const maxScore = questions.reduce((sum, q) => sum + q.points, 0);

  const questionMap = new Map(questions.map((q) => [q.id, q]));

  for (const answer of answers) {
    const question = questionMap.get(answer.questionId);
    if (!question) continue;

    const { points, isCorrect } = calculateQuestionPoints(
      question,
      answer.selectedOptions
    );
    totalScore += points;
    if (isCorrect) correctCount++;
  }

  return { totalScore, correctCount, maxScore };
}
