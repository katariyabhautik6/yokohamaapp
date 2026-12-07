export function HrGreetingIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 112 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft backdrop glow */}
      <circle cx="62" cy="48" r="38" fill="rgb(var(--brand) / 0.1)" />

      {/* Desk surface */}
      <rect x="8" y="80" width="96" height="6" rx="3" fill="rgb(var(--line))" />

      {/* Laptop screen & base */}
      <path d="M16 60C16 57.7909 17.7909 56 20 56H44C46.2091 56 48 57.7909 48 60V78H16V60Z" fill="#CBD5E1" className="dark:fill-[#334155]" />
      <rect x="20" y="60" width="24" height="14" rx="2" fill="#E2E8F0" className="dark:fill-[#1E293B]" />
      <path d="M12 78H52L55 81H9L12 78Z" fill="#94A3B8" className="dark:fill-[#475569]" />

      {/* Hair back */}
      <path d="M56 22C56 12.6112 63.6112 5 73 5C82.3888 5 90 12.6112 90 22V44C90 47.3137 87.3137 50 84 50H62C58.6863 50 56 47.3137 56 44V22Z" fill="#1E293B" />

      {/* Waving left arm */}
      <path
        d="M58 46L44 33C42.2 31.3 39.4 31.5 37.8 33.4C36.4 35.1 36.7 37.7 38.4 39.1L54 53"
        stroke="#F26522"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Waving hand */}
      <circle cx="39" cy="31" r="4.5" fill="#F3B89A" />

      {/* Body / Blazer */}
      <path
        d="M54 51C54 45.4772 58.4772 41 64 41H82C87.5228 41 92 45.4772 92 51V80H54V51Z"
        fill="#F26522"
      />
      {/* Inner blouse */}
      <path d="M67 41H79L73 61L67 41Z" fill="#FFFFFF" />

      {/* Right arm resting */}
      <path
        d="M90 48L97 64C98 66.5 96.5 69.2 94 70L80 74"
        stroke="#D95316"
        strokeWidth="8.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="78" cy="74" r="4" fill="#F3B89A" />

      {/* Neck & Face */}
      <rect x="69" y="34" width="8" height="9" rx="4" fill="#F3B89A" />
      <circle cx="73" cy="24" r="11.5" fill="#F6C3A8" />

      {/* Hair bangs */}
      <path
        d="M61 23C61 16 66 11 73 11C80 11 85 16 85 23C82 19 78 17 73 17C68 17 64 19 61 23Z"
        fill="#1E293B"
      />
      {/* Smile & Eyes */}
      <circle cx="69" cy="23.5" r="1.3" fill="#1E293B" />
      <circle cx="77" cy="23.5" r="1.3" fill="#1E293B" />
      <path d="M69.5 28C71.2 29.8 74.8 29.8 76.5 28" stroke="#B45309" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
