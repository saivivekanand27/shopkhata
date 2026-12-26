export default function BrandLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-2" aria-label="ShopKhata">
      <svg viewBox="0 0 44 44" className="h-9 w-9 shrink-0" aria-hidden="true">
        <path d="M7 18 22 7l15 11v18H7V18Z" fill="#C58159" />
        <path d="M11 17h22v15H11V17Z" fill="#F6F1EC" />
        <path d="M15 21h14v8H15v-8Z" fill="#21170F" />
        <path d="M18 21v8M26 21v8" stroke="#F6F1EC" strokeWidth="1.5" />
      </svg>
      {!compact && <span className="font-bold tracking-tight text-ink">ShopKhata</span>}
    </div>
  );
}
