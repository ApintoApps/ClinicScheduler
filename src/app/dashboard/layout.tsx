
'use client';

import Link from 'next/link';
import {
  Bell,
  Calendar,
  Home,
  LineChart,
  Package2,
  Settings,
  Smile,
  Users,
  MessageSquareHeart,
  PlusCircle,
  Search,
  Clock,
  Calendar as CalendarIcon,
  LifeBuoy,
  Menu,
  PanelLeft
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import Image from 'next/image';
import { AppLogo } from '@/components/app-logo';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Dialog, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { useState, useMemo, useEffect } from 'react';
import { format } from 'date-fns';
import { usersData } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { SupportDialog } from '@/components/support-dialog';
import { ScheduleAppointmentDialog } from '@/components/schedule-appointment-dialog';


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [supportDialogOpen, setSupportDialogOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Hardcoded current user for demonstration purposes
  const currentUser = useMemo(() => usersData.find(u => u.email.toLowerCase() === 'jakjoejoe@gmail.com'), []);
  const userFirstName = currentUser?.name.split(' ')[0];
  const userAvatarText = currentUser?.name.split(' ').map(n => n[0]).join('').toUpperCase();


  const navItems = [
    { href: '/dashboard', icon: Home, label: 'Dashboard' },
    { href: '/dashboard/appointments', icon: Calendar, label: 'Appointments' },
    { href: '/dashboard/clients', icon: Users, label: 'Clients' },
    { href: '/dashboard/reminders', icon: MessageSquareHeart, label: 'SMS Reminders' },
    { href: '/dashboard/reporting', icon: LineChart, label: 'Reporting' },
    { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
  ];

  const pageInfo = useMemo(() => {
    const pageTitleMap: Record<string, { title: string; description: string }> = {
      '/dashboard': { title: 'Dashboard', description: 'Welcome to your analytics dashboard.' },
      '/dashboard/appointments': { title: "Today's Appointments", description: '' }, // Description set in useEffect
      '/dashboard/clients': { title: 'Clients', description: 'Manage your clients and their information.' },
      '/dashboard/clients/import-log': { title: 'Clients', description: 'History of all bulk client imports from CSV files.' },
      '/dashboard/reminders': { title: 'SMS Reminders', description: 'Generate and send SMS reminders to clients.' },
      '/dashboard/reporting': { title: 'Reporting', description: 'View analytics and generate reports.' },
      '/dashboard/settings': { title: 'Settings', description: 'Manage system settings and user roles.' },
    };

    const info = pageTitleMap[pathname] || { title: 'Dashboard', description: '' };
    
    if (isClient && pathname === '/dashboard/appointments') {
      info.description = `Schedule overview for ${format(new Date(), 'EEEE, MMMM d, yyyy')}`;
    }

    return info;
  }, [pathname, isClient]);
  
  const getIsActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  const handleMobileLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <>
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-card md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
              <AppLogo />
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-2">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                    { 'bg-muted text-primary': getIsActive(item.href) }
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="mt-auto p-4">
            <Card>
              <CardHeader className="p-4 pb-2">
                <CardTitle>Need Help?</CardTitle>
                <CardDescription>
                  Contact support for any questions or issues you might have.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                  <Button size="sm" className="w-full" onClick={() => setSupportDialogOpen(true)}>
                    Contact Support
                  </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <div className="flex flex-col h-screen">
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
              <nav className="grid gap-2 text-lg font-medium">
                <Link
                  href="#"
                  className="flex items-center gap-2 text-lg font-semibold"
                >
                  <AppLogo />
                </Link>
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground',
                      { 'bg-muted text-foreground': getIsActive(item.href) }
                    )}
                    onClick={handleMobileLinkClick}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto">
                 <Card>
                    <CardHeader>
                      <CardTitle>Need Help?</CardTitle>
                      <CardDescription>
                         Contact support for any questions or issues.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button size="sm" className="w-full" onClick={() => { setSupportDialogOpen(true); handleMobileLinkClick(); }}>
                        Contact Support
                      </Button>
                    </CardContent>
                  </Card>
              </div>
            </SheetContent>
          </Sheet>
          <div className="flex-1">
             <div>
                <h1 className="text-lg sm:text-2xl font-bold tracking-tight">{pageInfo.title}</h1>
                <p className="text-sm text-muted-foreground hidden sm:block">{pageInfo.description}</p>
             </div>
          </div>
          <div className="flex items-center gap-4">
            <ScheduleAppointmentDialog>
              <Button size="sm" className="gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Schedule
                </span>
              </Button>
            </ScheduleAppointmentDialog>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Avatar>
                      <AvatarImage src={currentUser?.avatar} alt={currentUser?.name} />
                      <AvatarFallback>{userAvatarText || 'U'}</AvatarFallback>
                  </Avatar>
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                {currentUser && (
                  <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="flex flex-col items-start gap-2 focus:bg-transparent">
                    <div className="flex items-center gap-2">
                       <Avatar>
                          <AvatarImage src={currentUser?.avatar} alt={currentUser?.name} />
                          <AvatarFallback>{userAvatarText}</AvatarFallback>
                       </Avatar>
                       <div className="flex flex-col">
                        <span className="font-semibold">{currentUser.name}</span>
                        <span className="text-xs text-muted-foreground">{currentUser.email}</span>
                       </div>
                    </div>
                  </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/settings">Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setSupportDialogOpen(true)}>Support</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/login">Logout</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-background">
          {children}
        </main>
      </div>
    </div>
    
    <SupportDialog open={supportDialogOpen} onOpenChange={setSupportDialogOpen} />
    </>
  );
}
