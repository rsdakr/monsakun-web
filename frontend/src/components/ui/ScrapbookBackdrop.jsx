import React from 'react';

/**
 * Latar Atmosfer Scrapbook & Simbol Matematika Samar (+ − × ÷ =)
 * Mengisi area pinggir monitor lebar (16:9) agar terasa hangat & hidup tanpa menambah teks ramai.
 */
export default function ScrapbookBackdrop({ subtle = false }) {
  const opacityClass = subtle ? 'opacity-45' : 'opacity-70';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {/* Blob pastel kiri atas */}
      <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#D6E0F0]/75 blur-2xl" />
      {/* Blob pastel kanan bawah */}
      <div className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-[#CBE5DE]/65 blur-2xl" />
      {/* Blob hangat halus kanan atas */}
      <div className="absolute top-1/4 -right-20 h-64 w-64 rounded-full bg-[#F5E4C3]/45 blur-2xl" />

      {/* Simbol matematika & coretan scrapbook samar di tepi luar layar */}
      <div className={`hidden lg:block ${opacityClass}`}>
        {/* Plus kiri atas */}
        <span className="absolute top-24 left-10 font-display text-4xl font-black text-[#4F5D8A]/30 -rotate-12 select-none">
          +
        </span>
        {/* Kali kanan atas */}
        <span className="absolute top-28 right-12 font-display text-4xl font-black text-[#2B7A78]/30 rotate-12 select-none">
          ×
        </span>
        {/* Bagi kiri tengah */}
        <span className="absolute top-[52%] left-8 font-display text-4xl font-black text-[#D99B26]/35 rotate-6 select-none">
          ÷
        </span>
        {/* Sama dengan kanan tengah */}
        <span className="absolute top-[54%] right-10 font-display text-4xl font-black text-[#4F5D8A]/25 -rotate-6 select-none">
          =
        </span>
        {/* Kurang kiri bawah */}
        <span className="absolute bottom-14 left-16 font-display text-5xl font-black text-[#2B7A78]/25 -rotate-12 select-none">
          −
        </span>

        {/* Bintang doodle kanan atas */}
        <svg
          viewBox="0 0 60 60"
          className="absolute top-44 right-24 h-10 w-10"
          fill="none"
        >
          <path
            d="M30 6 L35 24 L54 30 L35 36 L30 54 L25 36 L6 30 L25 24 Z"
            fill="#EED4A6"
            stroke="#242B35"
            strokeWidth="2.4"
            strokeLinejoin="round"
            opacity="0.7"
          />
        </svg>

        {/* Segitiga geometris kiri bawah */}
        <svg
          viewBox="0 0 110 110"
          className="absolute bottom-6 left-4 h-24 w-24"
          fill="none"
        >
          <path
            d="M18 32 L92 22 L66 96 Z"
            fill="#C7D0E8"
            stroke="#242B35"
            strokeWidth="2.6"
            strokeLinejoin="round"
            opacity="0.65"
          />
        </svg>

        {/* Garis gelombang kanan bawah */}
        <svg
          viewBox="0 0 110 44"
          className="absolute right-8 bottom-8 h-10 w-24"
          fill="none"
        >
          <path
            d="M6 16 Q20 4 34 16 T62 16 T90 16"
            stroke="#4F5D8A"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M14 32 Q28 20 42 32 T70 32 T98 32"
            stroke="#2B7A78"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.55"
          />
        </svg>
      </div>
    </div>
  );
}
