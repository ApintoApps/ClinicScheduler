
import { cn } from '@/lib/utils';
import Image from 'next/image';

export function AppLogo({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-center gap-2", className)} {...props}>
      <Image src="https://github.com/SmartSappInfo/DynamicWebsiteImages/raw/main/GHS%20Logo.jpg" alt="AintoGH Logo" width={32} height={32} className="group-data-[collapsed=icon]:hidden" />
      <h1 className="text-base font-semibold text-black group-data-[collapsed=icon]:hidden">AintoGH ANC Scheduler</h1>
       <Image src="https://github.com/SmartSappInfo/DynamicWebsiteImages/raw/main/GHS%20Logo.jpg" alt="AintoGH Logo" width={32} height={32} className="hidden group-data-[collapsed=icon]:block" />
    </div>
  );
}
