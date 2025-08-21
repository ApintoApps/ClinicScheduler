import { cn } from '@/lib/utils';
import Image from 'next/image';

export function AppLogo({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-center gap-2", className)} {...props}>
      <Image src="https://storage.googleapis.com/project-spark-b2b3b-dev-images/user-temp/39a6741b-4395-4632-8419-74d6c4125d08.png" alt="AintoGH Logo" width={32} height={32} />
      <h1 className="text-xl font-bold text-primary">AintoGH ANC Scheduler</h1>
    </div>
  );
}
