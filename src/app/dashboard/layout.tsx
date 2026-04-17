'use client';

import Link from 'next/link';
import {
  Calendar,
  Home,
  LineChart,
  Settings,
  Users,
  MessageSquareHeart,
  PlusCircle,
} from 'lucide-react';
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
import { AppLogo } from '@/components/app-logo';
import { usePathname } from 'next/navigation';
import { useState, useMemo, useEffect } from 'react';
import { format } from 'date-fns';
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
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Refactored to use the generic admin email
  const currentUser = { name: 'Admin User', email: 'admin@aintogh.com', avatar: '' };
  const userFirstName = currentUser.name.split(' ')[0];
  const userAvatarText = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase();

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
      '/dashboard/appointments': { title: "Today's Appointments", description: '' },
      '/dashboard/clients': { title: 'Clients', description: 'Manage your clients and their information.' },
      '/dashboard/clients/import-log': { title: 'Clients', description: 'History of all bulk client imports.' },
      '/dashboard/reminders': { title: 'SMS Reminders', description: 'Generate and send SMS reminders.' },
      '/dashboard/reporting': { title: 'Reporting', description: 'View analytics and generate reports.' },
      '/dashboard/settings': { title: 'Settings', description: 'Manage system settings and users.' },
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

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader className="relative h-14 justify-center p-0 group">
          <div className="flex h-full w-full items-center justify-center relative">
              <AppLogo className="transition-opacity duration-200 group-hover:opacity-0 group-data-[state=expanded]:group-hover:opacity-100" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 group-data-[state=expanded]:hidden">
                <SidebarTrigger />
              </div>
          </div>
          <div className="hidden group-data-[state=expanded]:block absolute right-2">
             <SidebarTrigger />
          </div>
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
                <CardTitle className="text-sm">Need Help?</CardTitle>
                <CardDescription className="text-xs">
                  Contact support for any questions.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                  <Button size="sm" variant="outline" className="w-full text-xs" onClick={() => setSupportDialogOpen(true)}>
                    Contact Support
                  </Button>
              </CardContent>
            </Card>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-screen overflow-hidden">
          <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
            <div>
                <h1 className="text-lg font-bold tracking-tight">{pageInfo.title}</h1>
                <p className="text-xs text-muted-foreground hidden sm:block">{pageInfo.description}</p>
            </div>
            
            <div className="flex items-center gap-4">
              <ScheduleAppointmentDialog>
                <Button size="sm" className="gap-1">
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only">Schedule</span>
                </Button>
              </ScheduleAppointmentDialog>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary" size="icon" className="rounded-full">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={currentUser.avatar} />
                        <AvatarFallback>{userAvatarText}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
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
          <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-background/50">
            {children}
          </main>
        </div>
      </SidebarInset>
      <SupportDialog open={supportDialogOpen} onOpenChange={setSupportDialogOpen} />
    </SidebarProvider>
  );
}
