// ============================================================
// BIST Analiz — Header Component
// ============================================================

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ChevronRight } from 'lucide-react';

const PATH_LABELS: Record<string, string> = {
  stock: 'Hisse',
  backtest: 'Backtest',
  screener: 'Tarayıcı',
  compare: 'Karşılaştır',
};

export function Header() {
  const pathname = usePathname();

  // Build breadcrumbs
  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs: { label: string; href: string }[] = [
    { label: 'Ana Sayfa', href: '/' },
  ];

  let currentPath = '';
  for (const segment of segments) {
    currentPath += `/${segment}`;
    const label = PATH_LABELS[segment] || segment;
    breadcrumbs.push({ label, href: currentPath });
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900/50 px-4 md:px-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1 text-sm">
        {breadcrumbs.map((crumb, index) => (
          <span key={crumb.href} className="flex items-center gap-1">
            {index > 0 && <ChevronRight className="h-3 w-3 text-slate-600" />}
            {index === breadcrumbs.length - 1 ? (
              <span className="font-medium text-slate-200">{crumb.label}</span>
            ) : (
              <Link
                href={crumb.href}
                className="text-slate-400 transition-colors hover:text-slate-200"
              >
                {index === 0 ? (
                  <Home className="h-4 w-4" />
                ) : (
                  crumb.label
                )}
              </Link>
            )}
          </span>
        ))}
      </nav>

      {/* Right side - can add theme toggle etc */}
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-400 md:flex">
          <div className="h-2 w-2 rounded-full bg-green-500" />
          <span>BIST Açık</span>
        </div>
      </div>
    </header>
  );
}
