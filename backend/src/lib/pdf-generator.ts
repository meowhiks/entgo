// PDF Report Generator for VIP Users

import { prisma } from "./prisma";
import { calculatePercentage } from "./utils";
import type {
  SubjectScore,
  TopicScore,
  WrongAnswer,
} from "../types/ent";

/**
 * PDF Report Data Structure
 */
export interface PdfReportData {
  user: {
    name: string;
    email: string;
  };
  attempt: {
    id: string;
    completedAt: Date;
    watermarkId: string;
    score: number;
    maxScore: number;
    percentage: number;
    timeSpentMinutes: number;
    averageTimePerQuestion: number;
  };
  combination: {
    name: string;
  };
  bySubject: {
    code: string;
    name: string;
    score: number;
    maxScore: number;
    percentage: number;
  }[];
  byTopic: {
    name: string;
    subjectName: string;
    percentage: number;
    isWeak: boolean;
  }[];
  wrongAnswers: {
    number: number;
    questionText: string;
    topicName: string;
    selectedAnswer: string;
    correctAnswer: string;
    explanation?: string;
  }[];
  recommendations: string[];
  generatedAt: Date;
}

/**
 * Prepare data for PDF report
 */
export async function preparePdfReportData(
  attemptId: string
): Promise<PdfReportData> {
  const attempt = await prisma.testAttempt.findUnique({
    where: { id: attemptId },
    include: {
      user: true,
      test: {
        include: {
          combination: true,
        },
      },
      answers: {
        include: {
          question: {
            include: {
              topic: true,
              subject: true,
              options: true,
            },
          },
        },
      },
    },
  });

  if (!attempt) {
    throw new Error("Попытка теста не найдена");
  }

  if (attempt.status !== "completed") {
    throw new Error("Тест не завершен");
  }

  // Parse subject scores from JSON
  let subjectScores: Record<string, { score: number; maxScore: number }> = {};
  if (attempt.subjectScores) {
    try {
      subjectScores = JSON.parse(attempt.subjectScores);
    } catch {
      // Ignore parsing errors
    }
  }

  // Calculate by subject
  const bySubjectMap: Record<string, { code: string; name: string; score: number; maxScore: number }> = {};

  for (const answer of attempt.answers) {
    const subjectCode = answer.question.subject.code;
    const subjectName = answer.question.subject.name;

    if (!bySubjectMap[subjectCode]) {
      bySubjectMap[subjectCode] = {
        code: subjectCode,
        name: subjectName,
        score: 0,
        maxScore: 0,
      };
    }

    bySubjectMap[subjectCode].score += answer.pointsEarned;
    bySubjectMap[subjectCode].maxScore += answer.question.points;
  }

  const bySubject = Object.values(bySubjectMap).map((s) => ({
    ...s,
    percentage: calculatePercentage(s.score, s.maxScore),
  }));

  // Calculate by topic
  const byTopicMap: Record<string, { name: string; subjectName: string; correct: number; total: number }> = {};

  for (const answer of attempt.answers) {
    if (!answer.question.topic) continue;

    const topicId = answer.question.topic.id;
    const topicName = answer.question.topic.name;
    const subjectName = answer.question.subject.name;

    if (!byTopicMap[topicId]) {
      byTopicMap[topicId] = {
        name: topicName,
        subjectName,
        correct: 0,
        total: 0,
      };
    }

    byTopicMap[topicId].total++;
    if (answer.isCorrect) {
      byTopicMap[topicId].correct++;
    }
  }

  const byTopic = Object.values(byTopicMap)
    .map((t) => ({
      name: t.name,
      subjectName: t.subjectName,
      percentage: calculatePercentage(t.correct, t.total),
      isWeak: calculatePercentage(t.correct, t.total) < 50,
    }))
    .sort((a, b) => a.percentage - b.percentage);

  // Get wrong answers
  const wrongAnswers = attempt.answers
    .filter((a) => !a.isCorrect)
    .map((a, index) => {
      let selectedOptions: string[] = [];
      try {
        selectedOptions = JSON.parse(a.selectedOptions);
      } catch {
        selectedOptions = [a.selectedOptions];
      }

      const correctLabels = a.question.options
        .filter((o) => o.isCorrect)
        .map((o) => o.label);

      return {
        number: index + 1,
        questionText: a.question.text.substring(0, 200) + (a.question.text.length > 200 ? "..." : ""),
        topicName: a.question.topic?.name || "Без темы",
        selectedAnswer: selectedOptions.join(", "),
        correctAnswer: correctLabels.join(", "),
        explanation: a.question.explanation || undefined,
      };
    });

  // Generate recommendations
  const recommendations = generateRecommendations(bySubject, byTopic);

  // Calculate time
  const timeSpentMinutes = Math.round(attempt.timeSpentSeconds / 60);
  const averageTimePerQuestion = attempt.answers.length > 0
    ? Math.round(attempt.timeSpentSeconds / attempt.answers.length)
    : 0;

  return {
    user: {
      name: attempt.user.name,
      email: attempt.user.email,
    },
    attempt: {
      id: attempt.id,
      completedAt: attempt.completedAt || new Date(),
      watermarkId: attempt.watermarkId,
      score: attempt.score,
      maxScore: attempt.maxScore,
      percentage: calculatePercentage(attempt.score, attempt.maxScore),
      timeSpentMinutes,
      averageTimePerQuestion,
    },
    combination: {
      name: attempt.test.combination?.name || "Пробный вариант",
    },
    bySubject,
    byTopic,
    wrongAnswers,
    recommendations,
    generatedAt: new Date(),
  };
}

/**
 * Generate recommendations based on results
 */
function generateRecommendations(
  bySubject: { code: string; name: string; percentage: number }[],
  byTopic: { name: string; percentage: number; isWeak: boolean }[]
): string[] {
  const recommendations: string[] = [];

  // Weak subjects
  const weakSubjects = bySubject.filter((s) => s.percentage < 50);
  if (weakSubjects.length > 0) {
    const names = weakSubjects.map((s) => s.name).join(", ");
    recommendations.push(
      `Рекомендуем уделить больше внимания предметам: ${names}`
    );
  }

  // Weak topics
  const weakTopics = byTopic.filter((t) => t.isWeak).slice(0, 5);
  if (weakTopics.length > 0) {
    const names = weakTopics.map((t) => t.name).join(", ");
    recommendations.push(
      `Слабые темы для повторения: ${names}`
    );
  }

  // General advice
  const avgPercentage = bySubject.reduce((sum, s) => sum + s.percentage, 0) / bySubject.length;

  if (avgPercentage >= 80) {
    recommendations.push(
      "Отличный результат! Продолжайте регулярную практику для закрепления знаний."
    );
  } else if (avgPercentage >= 60) {
    recommendations.push(
      "Хороший уровень подготовки. Сосредоточьтесь на слабых местах."
    );
  } else if (avgPercentage >= 40) {
    recommendations.push(
      "Рекомендуем систематическое повторение материала и ежедневную практику."
    );
  } else {
    recommendations.push(
      "Начните с базовых тем и постепенно переходите к сложным. Регулярность важнее интенсивности."
    );
  }

  return recommendations;
}

/**
 * Generate HTML for PDF (can be converted to PDF using puppeteer or similar)
 */
export function generatePdfHtml(data: PdfReportData): string {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("ru-RU", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return `
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Отчет ENTgo - ${data.user.name}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      padding: 40px;
      max-width: 800px;
      margin: 0 auto;
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      border-bottom: 2px solid #9E6752;
      padding-bottom: 20px;
    }
    .header h1 {
      color: #9E6752;
      font-size: 28px;
      margin-bottom: 10px;
    }
    .watermark {
      font-size: 12px;
      color: #999;
      text-align: right;
    }
    .section {
      margin-bottom: 30px;
    }
    .section h2 {
      color: #2D4354;
      font-size: 20px;
      margin-bottom: 15px;
      border-bottom: 1px solid #ddd;
      padding-bottom: 5px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 15px;
    }
    .info-item {
      background: #f5f5f5;
      padding: 15px;
      border-radius: 8px;
    }
    .info-item label {
      font-size: 12px;
      color: #666;
      display: block;
    }
    .info-item value {
      font-size: 24px;
      font-weight: bold;
      color: #2D4354;
    }
    .subject-table, .topic-table, .error-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    .subject-table th, .subject-table td,
    .topic-table th, .topic-table td,
    .error-table th, .error-table td {
      padding: 10px;
      text-align: left;
      border-bottom: 1px solid #ddd;
    }
    .subject-table th, .topic-table th, .error-table th {
      background: #f5f5f5;
      font-weight: 600;
    }
    .weak {
      color: #e74c3c;
    }
    .strong {
      color: #27ae60;
    }
    .recommendation {
      background: #fff8e1;
      border-left: 4px solid #ffc107;
      padding: 15px;
      margin-bottom: 10px;
      border-radius: 0 8px 8px 0;
    }
    .footer {
      text-align: center;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #ddd;
      color: #666;
      font-size: 12px;
    }
    @media print {
      body {
        padding: 20px;
      }
      .section {
        page-break-inside: avoid;
      }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>ENTgo - Отчет о тестировании</h1>
    <p><strong>${data.user.name}</strong></p>
    <p>${data.combination.name}</p>
    <p class="watermark">ID: ${data.attempt.watermarkId}</p>
  </div>

  <div class="section">
    <h2>Общий результат</h2>
    <div class="info-grid">
      <div class="info-item">
        <label>Баллы</label>
        <value>${data.attempt.score} / ${data.attempt.maxScore}</value>
      </div>
      <div class="info-item">
        <label>Процент</label>
        <value>${data.attempt.percentage}%</value>
      </div>
      <div class="info-item">
        <label>Время</label>
        <value>${data.attempt.timeSpentMinutes} мин</value>
      </div>
      <div class="info-item">
        <label>Среднее время на вопрос</label>
        <value>${data.attempt.averageTimePerQuestion} сек</value>
      </div>
    </div>
  </div>

  <div class="section">
    <h2>Результаты по предметам</h2>
    <table class="subject-table">
      <thead>
        <tr>
          <th>Предмет</th>
          <th>Баллы</th>
          <th>Процент</th>
        </tr>
      </thead>
      <tbody>
        ${data.bySubject.map((s) => `
          <tr>
            <td>${s.name}</td>
            <td>${s.score} / ${s.maxScore}</td>
            <td class="${s.percentage < 50 ? 'weak' : s.percentage >= 80 ? 'strong' : ''}">${s.percentage}%</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  </div>

  ${data.byTopic.length > 0 ? `
  <div class="section">
    <h2>Результаты по темам</h2>
    <table class="topic-table">
      <thead>
        <tr>
          <th>Тема</th>
          <th>Предмет</th>
          <th>Процент</th>
        </tr>
      </thead>
      <tbody>
        ${data.byTopic.slice(0, 10).map((t) => `
          <tr>
            <td>${t.name}</td>
            <td>${t.subjectName}</td>
            <td class="${t.isWeak ? 'weak' : t.percentage >= 80 ? 'strong' : ''}">${t.percentage}%</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  </div>
  ` : ""}

  ${data.wrongAnswers.length > 0 ? `
  <div class="section">
    <h2>Анализ ошибок</h2>
    <table class="error-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Вопрос</th>
          <th>Ваш ответ</th>
          <th>Правильный</th>
        </tr>
      </thead>
      <tbody>
        ${data.wrongAnswers.slice(0, 20).map((w) => `
          <tr>
            <td>${w.number}</td>
            <td>${w.questionText}</td>
            <td class="weak">${w.selectedAnswer}</td>
            <td class="strong">${w.correctAnswer}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  </div>
  ` : ""}

  <div class="section">
    <h2>Рекомендации</h2>
    ${data.recommendations.map((r) => `
      <div class="recommendation">${r}</div>
    `).join("")}
  </div>

  <div class="footer">
    <p>Отчет сгенерирован ${formatDate(data.generatedAt)}</p>
    <p>ENTgo - Платформа подготовки к ЕНТ</p>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Save PDF report record to database
 */
export async function savePdfReport(
  userId: string,
  attemptId: string,
  fileUrl: string,
  fileName: string,
  fileSize: number = 0
): Promise<string> {
  const report = await prisma.pdfReport.create({
    data: {
      userId,
      attemptId,
      fileUrl,
      fileName,
      fileSize,
    },
  });

  return report.id;
}
