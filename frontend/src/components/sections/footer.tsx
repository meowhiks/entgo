import Link from "next/link";

export default function Footer() {
  return (
    <footer className="py-8 px-4 border-t border-[#c0e0de] dark:border-[#3a4a4a] bg-white dark:bg-[#1a1a1a]">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold">
            <span className="text-black dark:text-white">ENT</span>
            <span className="text-[#afcad0]">go</span>
          </span>
          <span className="text-black/70 dark:text-white/70 text-sm">© 2025</span>
        </div>
        <div className="flex gap-6 text-sm text-black dark:text-white">
          <Link href="/privacy">Конфиденциальность</Link>
          <Link href="/terms">Условия</Link>
          <Link href="/contact">Контакты</Link>
        </div>
      </div>
    </footer>
  );
}
