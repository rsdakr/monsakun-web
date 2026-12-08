import React from 'react';

/**
 * Kontainer Kertas Buku Catatan (Notebook / Scrapbook) mengacu pada Halaman 1, 3, 5, 13 PDF Canva
 * dengan palet warna Soft Sky & Lavender, bayangan keras yang rapi, dan awan scallop halus.
 */
export default function NotebookContainer({
  children,
  className = '',
  innerClassName = '',
  showHoles = true,
  holeCount = 8,
  tapes = 'top-corners', // 'top-corners' | 'top-center' | 'none'
  showPaperclip = false,
  showCloud = false,
  compact = false,
}) {
  return (
    <div className={`relative ${className}`}>
      {/* Latar awan scallop lembut (Soft Lavender) persis gaya Hal. 1 PDF tanpa sudut patah */}
      {showCloud && (
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 560"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -inset-x-10 -inset-y-10 sm:-inset-x-14 sm:-inset-y-12 -z-10 h-[calc(100%+5rem)] w-[calc(100%+5rem)] sm:h-[calc(100%+6rem)] sm:w-[calc(100%+7rem)]"
          fill="none"
        >
          <path
            d="
              M 135 72
              C 165 24, 245 24, 275 68
              C 315 18, 415 18, 455 68
              C 495 18, 595 18, 635 68
              C 675 18, 775 18, 815 68
              C 865 28, 938 68, 932 135
              C 982 175, 982 265, 936 305
              C 982 348, 976 445, 916 472
              C 898 532, 815 542, 772 500
              C 728 548, 628 548, 584 500
              C 540 548, 440 548, 396 500
              C 352 548, 252 548, 208 500
              C 150 542, 76 516, 72 448
              C 20 408, 20 318, 68 278
              C 20 232, 24 140, 82 112
              C 86 68, 114 62, 135 72 Z
            "
            fill="#D8E2F0"
            opacity="0.92"
          />
        </svg>
      )}

      {/* Washi tape bergerigi di sudut atas */}
      {tapes === 'top-corners' && (
        <>
          <div
            aria-hidden="true"
            className="washi-tape pointer-events-none absolute -top-5 left-7 sm:left-12 z-20 h-11 w-8 sm:h-12 sm:w-9 -rotate-6 rounded-[2px] bg-[#EED4A6]"
            style={{
              clipPath:
                'polygon(0% 0%, 100% 0%, 91% 16%, 100% 32%, 92% 50%, 100% 68%, 91% 84%, 100% 100%, 0% 100%, 9% 84%, 0% 68%, 8% 50%, 0% 32%, 9% 16%)',
            }}
          />
          <div
            aria-hidden="true"
            className="washi-tape pointer-events-none absolute -top-5 right-7 sm:right-12 z-20 h-11 w-8 sm:h-12 sm:w-9 rotate-6 rounded-[2px] bg-[#C7D0E8]"
            style={{
              clipPath:
                'polygon(0% 0%, 100% 0%, 91% 16%, 100% 32%, 92% 50%, 100% 68%, 91% 84%, 100% 100%, 0% 100%, 9% 84%, 0% 68%, 8% 50%, 0% 32%, 9% 16%)',
            }}
          />
        </>
      )}

      {tapes === 'top-center' && (
        <div
          aria-hidden="true"
          className="washi-tape pointer-events-none absolute -top-3.5 left-1/2 z-20 h-6 w-24 -translate-x-1/2 -rotate-2 rounded-[3px] bg-[#BCE0D7]"
        />
      )}

      {/* Klip kertas opsional (referensi Hal. 3 & 5 PDF) */}
      {showPaperclip && (
        <svg
          aria-hidden="true"
          viewBox="0 0 36 72"
          className="pointer-events-none absolute -top-5 right-6 z-20 h-14 w-7 rotate-12 drop-shadow-[1px_2px_0px_#242B35]"
          fill="none"
        >
          <path
            d="M12 22 V52 C12 60 24 60 24 52 V14 C24 6 8 6 8 14 V50 C8 64 28 64 28 50 V24"
            stroke="#242B35"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M12 22 V52 C12 60 24 60 24 52 V14 C24 6 8 6 8 14 V50 C8 64 28 64 28 50 V24"
            stroke="#D99B26"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      )}

      {/* Badan kertas bergaris (sudut tegas & hard-shadow bersih) */}
      <div
        className={`relative ${
          compact
            ? 'rounded-[14px] notebook-paper-sm'
            : 'rounded-[12px] notebook-paper'
        } ${showHoles ? 'pl-11 sm:pl-16' : ''}`}
      >
        {/* Lubang binder/spiral di sisi kiri */}
        {showHoles && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 bottom-5 left-3 sm:left-4 flex flex-col justify-between py-1"
          >
            {Array.from({ length: holeCount }).map((_, idx) => (
              <span
                key={idx}
                className="block h-3.5 w-3.5 sm:h-4 sm:w-4 rounded-full border-[2.5px] border-[#242B35] bg-[#E6EEF5]"
              />
            ))}
          </div>
        )}

        {/* Garis margin vertikal tipis khas buku tulis */}
        {showHoles && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-9 sm:left-12 w-[1.5px] bg-[#C95353]/25"
          />
        )}

        <div className={`relative z-10 ${innerClassName}`}>{children}</div>
      </div>
    </div>
  );
}
