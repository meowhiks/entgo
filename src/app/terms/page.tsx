import Header from "@/components/header";
import Footer from "@/components/sections/footer";
import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFAF5] dark:bg-[#1a1a1a] transition-colors">
      <Header />
      
      <main className="flex-1 pt-32 pb-20 px-6 md:px-10">
        <div className="max-w-5xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-[#73766A] dark:text-[#a0a0a0] hover:text-[#2D4354] dark:hover:text-[#e5e5e5] mb-8 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Назад на главную
          </Link>

          <h1 className="text-4xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-8">Условия использования</h1>
          
          <div className="prose prose-lg max-w-none">
            <div className="bg-white/70 dark:bg-[#252525]/70 backdrop-blur-sm rounded-[20px] p-10 md:p-12 border border-[#73766A]/10 dark:border-[#404040] space-y-8 text-[#534145] dark:text-[#a0a0a0] text-base md:text-lg leading-relaxed transition-colors">
              <p className="text-[#73766A] dark:text-[#a0a0a0] text-sm">Последнее обновление: 25 января 2025 г.</p>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">1. Принятие условий</h2>
                <p>
                  Используя сервис ENTgo, вы подтверждаете, что прочитали, поняли и согласны соблюдать 
                  настоящие Условия использования. Если вы не согласны с какими-либо условиями, пожалуйста, 
                  не используйте Сервис.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">2. Описание сервиса</h2>
                <p>
                  ENTgo — это образовательная платформа для подготовки к Единому Национальному Тестированию (ЕНТ). 
                  Сервис предоставляет пробные тесты, аналитику результатов и систему ежедневной практики (streak).
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">3. Регистрация и аккаунт</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Для использования всех функций Сервиса необходима регистрация</li>
                  <li>Вы несёте ответственность за сохранность данных своего аккаунта</li>
                  <li>Один пользователь может иметь только один аккаунт</li>
                  <li>Запрещается передавать доступ к аккаунту третьим лицам</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">4. VIP-подписка</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>VIP-подписка предоставляет доступ к расширенным функциям Сервиса</li>
                  <li>Оплата производится ежемесячно</li>
                  <li>Вы можете отменить подписку в любое время</li>
                  <li>Возврат средств осуществляется в соответствии с законодательством РК</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">5. Правила использования</h2>
                <p>При использовании Сервиса запрещается:</p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                  <li>Копировать, распространять или публиковать материалы тестов</li>
                  <li>Использовать автоматизированные средства для доступа к Сервису</li>
                  <li>Пытаться обойти системы защиты контента</li>
                  <li>Делиться ответами на тесты с другими пользователями</li>
                  <li>Использовать Сервис в коммерческих целях без разрешения</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">6. Интеллектуальная собственность</h2>
                <p>
                  Все материалы Сервиса, включая тексты, изображения, дизайн и программный код, являются 
                  интеллектуальной собственностью ENTgo и защищены законодательством об авторском праве.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">7. Ограничение ответственности</h2>
                <p>
                  ENTgo не гарантирует конкретных результатов на реальном ЕНТ. Сервис предоставляется 
                  «как есть», и мы не несём ответственности за любые убытки, связанные с использованием Сервиса.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">8. Изменение условий</h2>
                <p>
                  Мы оставляем за собой право изменять настоящие Условия в любое время. Об изменениях 
                  мы уведомим вас по электронной почте или через Сервис.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">9. Применимое право</h2>
                <p>
                  Настоящие Условия регулируются законодательством Республики Казахстан. Все споры 
                  подлежат рассмотрению в судах Республики Казахстан.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">10. Контакты</h2>
                <p>
                  По вопросам, связанным с Условиями использования:
                </p>
                <p className="mt-4">
                  <strong className="text-[#2D4354] dark:text-[#e5e5e5]">Email:</strong> support@entgo.kz
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
