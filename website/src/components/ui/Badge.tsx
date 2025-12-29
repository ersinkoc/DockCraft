import type { ReactNode } from 'react';

export interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'postgres' | 'mysql' | 'mongo' | 'redis' | 'docker' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({ children, variant = 'default', size = 'sm', className = '' }: BadgeProps) {
  const baseClasses = 'inline-flex items-center font-medium rounded-full';

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  const variantClasses: Record<string, string> = {
    default: 'bg-[var(--color-bg-tertiary)] text-[var(--color-text-secondary)] border border-[var(--color-border)]',
    postgres: 'badge-postgres',
    mysql: 'badge-mysql',
    mongo: 'badge-mongo',
    redis: 'badge-redis',
    docker: 'badge-docker',
    success: 'bg-[var(--color-success)]/20 text-[var(--color-success)] border border-[var(--color-success)]/50',
    warning: 'bg-[var(--color-warning)]/20 text-[var(--color-warning)] border border-[var(--color-warning)]/50',
    error: 'bg-[var(--color-error)]/20 text-[var(--color-error)] border border-[var(--color-error)]/50',
  };

  return (
    <span className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
}
