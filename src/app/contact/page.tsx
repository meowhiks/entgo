import Header from "@/components/header";
import Footer from "@/components/sections/footer";
import Link from "next/link";

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFAF5] dark:bg-[#1a1a1a] transition-colors">
      <Header />
      
      <main className="flex-1 pt-32 pb-20 px-6 md:px-10">
        <div className="max-w-6xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-[#73766A] dark:text-[#a0a0a0] hover:text-[#2D4354] dark:hover:text-[#e5e5e5] mb-8 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Назад на главную
          </Link>

          <h1 className="text-4xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-8">Контакты</h1>
          
          <div className="grid md:grid-cols-2 gap-10">
            {/* Contact Info */}
            <div className="bg-white/70 dark:bg-[#252525]/70 backdrop-blur-sm rounded-[20px] p-8 md:p-10 border border-[#73766A]/10 dark:border-[#404040] transition-colors">
              <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-6">Свяжитесь с нами</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#FED7A5]/30 dark:bg-[#404040] rounded-xl flex items-center justify-center shrink-0">
                    <svg className="w-6 h-6 text-[#9E6752]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">Email</h3>
                    <p className="text-[#73766A] dark:text-[#a0a0a0]">support@entgo.kz</p>
                    <p className="text-sm text-[#73766A] dark:text-[#a0a0a0] mt-1">Ответим в течение 24 часов</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#FED7A5]/30 dark:bg-[#404040] rounded-xl flex items-center justify-center shrink-0">
                    <svg className="w-6 h-6 text-[#9E6752]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">Telegram</h3>
                    <p className="text-[#73766A] dark:text-[#a0a0a0]">@entgo_support</p>
                    <p className="text-sm text-[#73766A] dark:text-[#a0a0a0] mt-1">Быстрые ответы на вопросы</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#FED7A5]/30 dark:bg-[#404040] rounded-xl flex items-center justify-center shrink-0">
                    <svg className="w-6 h-6 text-[#9E6752]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">Адрес</h3>
                    <p className="text-[#73766A] dark:text-[#a0a0a0]">Казахстан, г. Алматы</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="bg-white/70 dark:bg-[#252525]/70 backdrop-blur-sm rounded-[20px] p-8 md:p-10 border border-[#73766A]/10 dark:border-[#404040] transition-colors">
              <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-6">Напишите нам</h2>
              
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#2D4354] dark:text-[#e5e5e5] mb-2">Имя</label>
                  <input
                    type="text"
                    className="w-full px-5 py-4 rounded-xl border border-[#73766A]/20 dark:border-[#404040] bg-white/50 dark:bg-[#1f1f1f] focus:outline-none focus:border-[#9E6752] transition-colors text-base text-[#2D4354] dark:text-[#e5e5e5] placeholder-[#73766A] dark:placeholder-[#a0a0a0]"
                    placeholder="Ваше имя"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#2D4354] dark:text-[#e5e5e5] mb-2">Email</label>
                  <input
                    type="email"
                    className="w-full px-5 py-4 rounded-xl border border-[#73766A]/20 dark:border-[#404040] bg-white/50 dark:bg-[#1f1f1f] focus:outline-none focus:border-[#9E6752] transition-colors text-base text-[#2D4354] dark:text-[#e5e5e5] placeholder-[#73766A] dark:placeholder-[#a0a0a0]"
                    placeholder="your@email.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#2D4354] dark:text-[#e5e5e5] mb-2">Тема</label>
                  <select className="w-full px-5 py-4 rounded-xl border border-[#73766A]/20 dark:border-[#404040] bg-white/50 dark:bg-[#1f1f1f] focus:outline-none focus:border-[#9E6752] transition-colors text-base text-[#2D4354] dark:text-[#e5e5e5]">
                    <option>Общий вопрос</option>
                    <option>Техническая поддержка</option>
                    <option>VIP-подписка</option>
                    <option>Предложение о сотрудничестве</option>
                    <option>Другое</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#2D4354] dark:text-[#e5e5e5] mb-2">Сообщение</label>
                  <textarea
                    className="w-full px-5 py-4 rounded-xl border border-[#73766A]/20 dark:border-[#404040] bg-white/50 dark:bg-[#1f1f1f] focus:outline-none focus:border-[#9E6752] transition-colors resize-none text-base min-h-[140px] text-[#2D4354] dark:text-[#e5e5e5] placeholder-[#73766A] dark:placeholder-[#a0a0a0]"
                    rows={5}
                    placeholder="Опишите ваш вопрос..."
                  ></textarea>
                </div>
                
                <button
                  type="submit"
                  className="w-full py-4 bg-[#9E6752] text-white font-semibold rounded-xl hover:bg-[#534145] transition-colors"
                >
                  Отправить сообщение
                </button>
              </form>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-6 text-center">Частые вопросы</h2>
            
            <div className="bg-white/70 dark:bg-[#252525]/70 backdrop-blur-sm rounded-[20px] p-8 md:p-10 border border-[#73766A]/10 dark:border-[#404040] space-y-6 text-[#534145] dark:text-[#a0a0a0] leading-relaxed transition-colors">
              <div>
                <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5] mb-2">Как отменить VIP-подписку?</h3>
                <p className="text-[#73766A] dark:text-[#a0a0a0]">
                  Вы можете отменить подписку в настройках профиля или написав нам на support@entgo.kz. 
                  Подписка будет действовать до конца оплаченного периода.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5] mb-2">Можно ли вернуть деньги за подписку?</h3>
                <p className="text-[#73766A] dark:text-[#a0a0a0]">
                  Да, если вы не использовали функции VIP-подписки, мы можем оформить возврат в течение 
                  7 дней с момента оплаты. Свяжитесь с поддержкой.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5] mb-2">Как восстановить пароль?</h3>
                <p className="text-[#73766A] dark:text-[#a0a0a0]">
                  На странице входа нажмите «Забыли пароль?» и введите email, на который зарегистрирован 
                  аккаунт. Мы отправим ссылку для восстановления.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5] mb-2">Тесты соответствуют реальному ЕНТ?</h3>
                <p className="text-[#73766A] dark:text-[#a0a0a0]">
                  Да, структура наших тестов полностью соответствует официальному формату ЕНТ: 
                  5 предметов, 120 заданий, 240 минут, максимум 140 баллов.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
