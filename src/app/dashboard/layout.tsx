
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
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';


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
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="justify-between group">
          <AppLogo />
          <SidebarTrigger className="group-data-[state=collapsed]:opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                <Link href={item.href} className="w-full">
                    <SidebarMenuButton 
                        isActive={getIsActive(item.href)}
                        tooltip={item.label}
                    >
                        <item.icon />
                        <span className="truncate">{item.label}</span>
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
            <Card className="group-data-[collapsible=icon]:hidden">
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
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-screen">
          <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
            <div className="flex items-center gap-2">
               <div className="flex-1">
                  <div>
                      <h1 className="text-lg sm:text-2xl font-bold tracking-tight">{pageInfo.title}</h1>
                      <p className="text-sm text-muted-foreground hidden sm:block">{pageInfo.description}</p>
                  </div>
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
      </SidebarInset>
    </SidebarProvider>
    
    <SupportDialog open={supportDialogOpen} onOpenChange={setSupportDialogOpen} />
    </>
  );
}
