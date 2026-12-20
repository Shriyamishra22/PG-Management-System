export default function StayLedgerLogo({ size = 'md' }) {
  const iconSize = size === 'lg' ? 68 : 48;
  const textSize = size === 'lg' ? 'text-[28px]' : 'text-[22px]';

  return (
    <div className="flex flex-col items-center">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M8 28L32 8L56 28"
          stroke="#0d9488"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="25" y="21" width="6" height="6" rx="1" fill="#312e81" />
        <rect x="33" y="21" width="6" height="6" rx="1" fill="#312e81" />
        <rect x="25" y="29" width="6" height="6" rx="1" fill="#312e81" />
        <rect x="33" y="29" width="6" height="6" rx="1" fill="#312e81" />
        <path
          d="M10 44C22 39 38 36 54 38"
          stroke="#0d9488"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M14 49C26 44 40 42 52 44"
          stroke="#0d9488"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <div className={`mt-1 font-bold tracking-tight ${textSize}`}>
        <span className="text-[#312e81]">Stay</span>
        <span className="text-[#0d9488]">Ledger</span>
      </div>
    </div>
  );
}
