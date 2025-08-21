import { Stethoscope } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AppLogo({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-center gap-2", className)} {...props}>
      <Stethoscope className="h-6 w-6 text-primary" />
      <h1 className="text-xl font-bold text-primary">ANC LAN Scheduler</h1>
    </div>
  );
}
