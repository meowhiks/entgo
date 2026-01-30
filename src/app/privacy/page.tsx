import Header from "@/components/header";
import Footer from "@/components/sections/footer";
import Link from "next/link";

export default function PrivacyPage() {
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

          <h1 className="text-4xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-8">Политика конфиденциальности</h1>
          
          <div className="prose prose-lg max-w-none">
            <div className="bg-white/70 dark:bg-[#252525]/70 backdrop-blur-sm rounded-[20px] p-10 md:p-12 border border-[#73766A]/10 dark:border-[#404040] space-y-8 text-[#534145] dark:text-[#a0a0a0] text-base md:text-lg leading-relaxed transition-colors">
              <p className="text-[#73766A] dark:text-[#a0a0a0] text-sm">Последнее обновление: 25 января 2025 г.</p>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">1. Общие положения</h2>
                <p>
                  Настоящая Политика конфиденциальности определяет порядок обработки и защиты персональных данных 
                  пользователей сервиса ENTgo (далее — «Сервис»). Используя Сервис, вы соглашаетесь с условиями 
                  данной Политики.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">2. Какие данные мы собираем</h2>
                <p>Мы можем собирать следующую информацию:</p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                  <li>Адрес электронной почты</li>
                  <li>Имя и фамилия (при регистрации)</li>
                  <li>Результаты прохождения тестов</li>
                  <li>Статистика использования Сервиса</li>
                  <li>Информация об устройстве и браузере</li>
                  <li>IP-адрес</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">3. Как мы используем данные</h2>
                <p>Собранные данные используются для:</p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                  <li>Предоставления доступа к функциям Сервиса</li>
                  <li>Формирования персонализированной аналитики и рекомендаций</li>
                  <li>Улучшения качества Сервиса</li>
                  <li>Связи с пользователями по вопросам поддержки</li>
                  <li>Отправки уведомлений (с вашего согласия)</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">4. Защита данных</h2>
                <p>
                  Мы принимаем технические и организационные меры для защиты ваших персональных данных от 
                  несанкционированного доступа, изменения, раскрытия или уничтожения. Все данные хранятся 
                  на защищённых серверах.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">5. Передача данных третьим лицам</h2>
                <p>
                  Мы не продаём и не передаём ваши персональные данные третьим лицам, за исключением случаев, 
                  предусмотренных законодательством Республики Казахстан, или с вашего явного согласия.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">6. Файлы cookie</h2>
                <p>
                  Сервис использует файлы cookie для улучшения пользовательского опыта. Вы можете отключить 
                  cookie в настройках браузера, однако это может повлиять на функциональность Сервиса.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">7. Ваши права</h2>
                <p>Вы имеете право:</p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                  <li>Запросить доступ к своим персональным данным</li>
                  <li>Исправить неточные данные</li>
                  <li>Удалить свои данные</li>
                  <li>Отозвать согласие на обработку данных</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-4">8. Контакты</h2>
                <p>
                  По вопросам, связанным с обработкой персональных данных, вы можете связаться с нами:
                </p>
                <p className="mt-4">
                  <strong className="text-[#2D4354] dark:text-[#e5e5e5]">Email:</strong> privacy@entgo.kz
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
