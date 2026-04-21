'use client';

import Link from 'next/link';
import { ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  showHome?: boolean;
  onBack?: () => void;
}

export function PageHeader({ 
  title, 
  subtitle, 
  showBack = true, 
  showHome = true,
  onBack 
}: PageHeaderProps) {
  return (
    <div className="mb-6 flex items-center gap-4">
      {showBack && (
        onBack ? (
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
        ) : (
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
        )
      )}
      {showHome && (
        <Link href="/">
          <Button variant="ghost" size="icon" title="首页">
            <Home className="h-5 w-5" />
          </Button>
        </Link>
      )}
      <div>
        <h1 className="text-xl font-bold text-gray-800">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
      </div>
    </div>
  );
}
