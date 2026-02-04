import { UserStatus } from '@/types/chat';
import { cn } from '@/lib/utils';

interface StatusIndicatorProps {
  status: UserStatus;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function StatusIndicator({ status, size = 'md', className }: StatusIndicatorProps) {
  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  const statusClasses = {
    online: 'bg-[hsl(var(--online))]',
    offline: 'bg-[hsl(var(--offline))]',
    away: 'bg-[hsl(var(--away))]',
  };

  return (
    <span
      className={cn(
        'rounded-full border-2 border-background',
        sizeClasses[size],
        statusClasses[status],
        className
      )}
    />
  );
}
