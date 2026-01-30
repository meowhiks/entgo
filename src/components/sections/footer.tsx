import Link from "next/link";

export default function Footer() {
  return (
    <footer className="py-8 px-4 border-t border-[#73766A]/10 dark:border-[#404040] transition-colors">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold">
            <span className="text-[#2D4354] dark:text-[#e5e5e5]">ENT</span>
            <span className="text-[#9E6752]">go</span>
          </span>
          <span className="text-[#73766A] dark:text-[#a0a0a0] text-sm">© 2025</span>
        </div>
        <div className="flex gap-6 text-sm text-[#73766A] dark:text-[#a0a0a0]">
          <Link href="/privacy" className="hover:text-[#2D4354] dark:hover:text-[#e5e5e5] transition-colors">
            Конфиденциальность
          </Link>
          <Link href="/terms" className="hover:text-[#2D4354] dark:hover:text-[#e5e5e5] transition-colors">
            Условия
          </Link>
          <Link href="/contact" className="hover:text-[#2D4354] dark:hover:text-[#e5e5e5] transition-colors">
            Контакты
          </Link>
        </div>
      </div>
    </footer>
  );
}
