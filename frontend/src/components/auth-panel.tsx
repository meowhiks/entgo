import Image from "next/image";

export default function AuthPanel() {
  return (
    <div className="relative hidden lg:flex lg:flex-col lg:min-h-screen lg:w-[55%] lg:shrink-0 p-[15px]">
      {/* Картинка: margin 15px, закругление 20px, без блюра и без оверлея */}
      <div className="flex-1 min-h-0 rounded-[20px] overflow-hidden relative">
        <Image
          src="/kaboompics_back-to-school-teenage-student-22548.jpg"
          alt=""
          fill
          className="object-cover object-center"
          priority
        />
        {/* ENTgo на картинке, внизу, крупнее */}
        <div className="absolute bottom-6 left-0 right-0 flex justify-center">
          <span className="text-4xl md:text-5xl font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
            ENT<span className="text-[#afcad0]">go</span>
          </span>
        </div>
      </div>
    </div>
  );
}
