import StayLedgerLogo from './StayLedgerLogo';

export default function SplashScreen() {
  return (
    <div className="flex min-h-screen justify-center bg-[#eef0f4]">
      <div className="relative flex min-h-screen w-full max-w-[440px] flex-col items-center justify-between overflow-hidden bg-white px-6 py-12 shadow-xl">
        {/* Top Teal-Indigo Wave */}
        <svg
          viewBox="0 0 440 60"
          className="pointer-events-none absolute top-0 left-0 w-full"
          preserveAspectRatio="none"
        >
          <path d="M0 0 L440 0 L440 28 Q 290 56 140 22 T 0 32 Z" fill="#0d9488" opacity="0.9" />
        </svg>

        <div className="mt-14 flex flex-col items-center text-center">
          <StayLedgerLogo size="lg" />
          <p className="mt-2 text-[14px] font-medium text-[#52525b]">
            PG Management System
            <br />
            Manage · Track · Grow
          </p>
        </div>

        {/* Clean PG Building Illustration */}
        <svg
          width="220"
          height="160"
          viewBox="0 0 220 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="my-4"
        >
          <ellipse cx="110" cy="142" rx="95" ry="12" fill="#ccfbf1" />
          <rect x="55" y="42" width="110" height="96" rx="6" fill="#ccfbf1" stroke="#0d9488" strokeWidth="2" />
          <rect x="49" y="34" width="122" height="12" rx="3" fill="#0d9488" />
          <rect x="70" y="56" width="18" height="20" rx="2" fill="#ffffff" stroke="#818cf8" strokeWidth="1.5" />
          <rect x="101" y="56" width="18" height="20" rx="2" fill="#ffffff" stroke="#818cf8" strokeWidth="1.5" />
          <rect x="132" y="56" width="18" height="20" rx="2" fill="#ffffff" stroke="#818cf8" strokeWidth="1.5" />
          <rect x="70" y="86" width="18" height="20" rx="2" fill="#ffffff" stroke="#818cf8" strokeWidth="1.5" />
          <rect x="132" y="86" width="18" height="20" rx="2" fill="#ffffff" stroke="#818cf8" strokeWidth="1.5" />
          <rect x="99" y="102" width="22" height="36" rx="3" fill="#312e81" />
          <circle cx="38" cy="112" r="18" fill="#5eead4" />
          <rect x="36" y="124" width="4" height="16" fill="#0f766e" />
          <circle cx="182" cy="114" r="16" fill="#5eead4" />
          <rect x="180" y="124" width="4" height="16" fill="#0f766e" />
        </svg>

        <div className="flex flex-col items-center gap-2 pb-4">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#99f6e4] border-t-[#0d9488]" />
          <span className="text-[12px] font-medium text-[#71717a]">Loading...</span>
        </div>

        {/* Bottom Teal-Indigo Wave */}
        <svg
          viewBox="0 0 440 60"
          className="pointer-events-none absolute bottom-0 left-0 w-full"
          preserveAspectRatio="none"
        >
          <path d="M0 24 Q 140 58 290 24 T 440 30 L 440 60 L 0 60 Z" fill="#0d9488" opacity="0.9" />
        </svg>
      </div>
    </div>
  );
}
