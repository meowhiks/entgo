/**
 * Email service using Resend
 */

import { Resend } from "resend";

let resend: Resend | null = null;

function getResend(): Resend {
  if (!resend) {
    resend = new Resend(process.env.RESEND_API_KEY || "");
  }
  return resend;
}

const FROM_EMAIL = process.env.FROM_EMAIL || "ENTgo <noreply@entgo.kz>";
const APP_URL = process.env.FRONTEND_URL || "https://entgo.kz";

/**
 * Send welcome email
 */
export async function sendWelcomeEmail(to: string, name: string) {
  try {
    await getResend().emails.send({
      from: FROM_EMAIL,
      to,
      subject: "Добро пожаловать в ENTgo!",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #4F46E5; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Добро пожаловать в ENTgo!</h1>
            </div>
            <div class="content">
              <h2>Привет, ${name}!</h2>
              <p>Спасибо за регистрацию на платформе ENTgo - вашем надежном помощнике в подготовке к ЕНТ.</p>
              <p>Что вы можете делать:</p>
              <ul>
                <li>✅ Проходить пробные тесты ЕНТ</li>
                <li>📊 Получать детальную аналитику</li>
                <li>🔥 Поддерживать streak и получать баллы</li>
                <li>💎 Приобрести VIP для расширенного доступа</li>
              </ul>
              <a href="${APP_URL}/me/tests" class="button">Начать подготовку</a>
            </div>
            <div class="footer">
              <p>ENTgo - Ваш путь к успеху на ЕНТ</p>
              <p>Если у вас есть вопросы, свяжитесь с нами: support@entgo.kz</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });
  } catch (error) {
    console.error("Error sending welcome email:", error);
  }
}

/**
 * Send streak reminder email
 */
export async function sendStreakReminderEmail(
  to: string,
  name: string,
  currentStreak: number
) {
  try {
    await getResend().emails.send({
      from: FROM_EMAIL,
      to,
      subject: `🔥 Не потеряйте свой streak ${currentStreak} дней!`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #EF4444; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .streak-box { background: white; border: 2px solid #EF4444; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
            .button { display: inline-block; padding: 12px 24px; background: #EF4444; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔥 Не забудьте про streak!</h1>
            </div>
            <div class="content">
              <h2>Привет, ${name}!</h2>
              <p>Вы не выполнили сегодняшнее задание streak.</p>
              <div class="streak-box">
                <h1 style="margin: 0; color: #EF4444; font-size: 48px;">${currentStreak}</h1>
                <p style="margin: 10px 0 0 0; color: #666;">дней подряд</p>
              </div>
              <p>Выполните всего ${currentStreak >= 10 ? "10" : "30"} вопросов сегодня, чтобы сохранить свой streak!</p>
              <a href="${APP_URL}/me/streak" class="button">Выполнить задание</a>
              <p style="color: #666; font-size: 14px; margin-top: 20px;">
                ⚠️ Если не выполните задание до конца дня, ваш streak сбросится до 0.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    });
  } catch (error) {
    console.error("Error sending streak reminder:", error);
  }
}

/**
 * Send VIP expiring email
 */
export async function sendVipExpiringEmail(
  to: string,
  name: string,
  daysLeft: number
) {
  try {
    await getResend().emails.send({
      from: FROM_EMAIL,
      to,
      subject: `💎 Ваш VIP статус истекает через ${daysLeft} ${daysLeft === 1 ? "день" : "дней"}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #8B5CF6; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 12px 24px; background: #8B5CF6; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>💎 VIP статус истекает</h1>
            </div>
            <div class="content">
              <h2>Привет, ${name}!</h2>
              <p>Ваш VIP статус истекает через <strong>${daysLeft} ${daysLeft === 1 ? "день" : "дней"}</strong>.</p>
              <p>С VIP вы получаете:</p>
              <ul>
                <li>📖 Подробные разборы всех ошибок</li>
                <li>📊 Полную статистику по темам</li>
                <li>📄 PDF отчёты</li>
                <li>🔥 30 вопросов streak в день</li>
                <li>🛡️ Защиту streak</li>
              </ul>
              <a href="${APP_URL}/pricing" class="button">Продлить VIP</a>
            </div>
          </div>
        </body>
        </html>
      `,
    });
  } catch (error) {
    console.error("Error sending VIP expiring email:", error);
  }
}

/**
 * Send VIP expired email
 */
export async function sendVipExpiredEmail(to: string, name: string) {
  try {
    await getResend().emails.send({
      from: FROM_EMAIL,
      to,
      subject: "💎 Ваш VIP статус истек",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #6B7280; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 12px 24px; background: #8B5CF6; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Ваш VIP статус истек</h1>
            </div>
            <div class="content">
              <h2>Привет, ${name}!</h2>
              <p>Ваш VIP статус истек. Спасибо что были с нами!</p>
              <p>Вы можете продлить VIP в любое время и снова получить доступ ко всем преимуществам:</p>
              <ul>
                <li>📖 Подробные разборы ошибок</li>
                <li>📊 Полная статистика</li>
                <li>📄 PDF отчёты</li>
                <li>🔥 30 вопросов streak в день</li>
              </ul>
              <a href="${APP_URL}/pricing" class="button">Продлить VIP</a>
            </div>
          </div>
        </body>
        </html>
      `,
    });
  } catch (error) {
    console.error("Error sending VIP expired email:", error);
  }
}

/**
 * Send test completed email
 */
export async function sendTestCompletedEmail(
  to: string,
  name: string,
  score: number,
  maxScore: number,
  testTitle: string
) {
  const percentage = Math.round((score / maxScore) * 100);

  try {
    await getResend().emails.send({
      from: FROM_EMAIL,
      to,
      subject: `Тест завершен: ${score}/${maxScore} баллов (${percentage}%)`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #10B981; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .score-box { background: white; border: 2px solid #10B981; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
            .button { display: inline-block; padding: 12px 24px; background: #10B981; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Тест завершен!</h1>
            </div>
            <div class="content">
              <h2>Привет, ${name}!</h2>
              <p>Вы завершили тест: <strong>${testTitle}</strong></p>
              <div class="score-box">
                <h1 style="margin: 0; color: #10B981; font-size: 48px;">${score}/${maxScore}</h1>
                <p style="margin: 10px 0 0 0; color: #666;">${percentage}% правильных ответов</p>
              </div>
              <p>Продолжайте готовиться и улучшайте свои результаты!</p>
              <a href="${APP_URL}/me/analytics" class="button">Посмотреть аналитику</a>
            </div>
          </div>
        </body>
        </html>
      `,
    });
  } catch (error) {
    console.error("Error sending test completed email:", error);
  }
}
