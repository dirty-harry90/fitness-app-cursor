import React from 'react';
import { cn } from '@/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'success' | 'warning' | 'error';
  children: React.ReactNode;
}

export default function Badge({
  variant = 'default',
  children,
  className,
  ...props
}: BadgeProps) {
  const variantClasses = {
    default: "badge badge-default",
    secondary: "badge badge-secondary",
    outline: "badge badge-outline",
    success: "badge border-transparent bg-success-100 text-success-800 hover:bg-success-200",
    warning: "badge border-transparent bg-warning-100 text-warning-800 hover:bg-warning-200",
    error: "badge border-transparent bg-error-100 text-error-800 hover:bg-error-200",
  };

  return (
    <span
      className={cn(variantClasses[variant], className)}
      {...props}
    >
      {children}
    </span>
  );
}
