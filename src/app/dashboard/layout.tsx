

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
  Wand2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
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
import { Dialog, DialogContent, DialogTrigger, DialogClose, DialogPortal, DialogTitle, DialogHeader, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { Separator } from '@/components/ui/separator';
import { appointmentsData, usersData } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { AddClientDialog } from '@/app/dashboard/clients/add-client-dialog';
import type { Client } from '@/lib/data';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { polishSupportRequest } from '@/ai/flows/support-request-flow';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const initialClientList = [
    {
        name: "Mary Asante",
        phone: "233241234567",
        address: "Kumasi, Ashanti Region",
        gestationalAge: "34 weeks",
        status: "Active",
        avatar: "https://placehold.co/40x40.png?text=MA"
    },
    {
        name: "Grace Osei",
        phone: "233244567890",
        address: "Accra, Greater Accra",
        gestationalAge: "28 weeks",
        status: "Active",
        avatar: "https://placehold.co/40x40.png?text=GO"
    },
    {
        name: "Efua Asare",
        phone: "233209876543",
        address: "Ho, Volta Region",
        gestationalAge: "30 weeks",
        status: "Active",
        avatar: "https://placehold.co/40x40.png?text=EA"
    },
    {
        name: "Akosua Mensah",
        phone: "233201112233",
        address: "Takoradi, Western Region",
        gestationalAge: "36 weeks",
        status: "Active",
        avatar: "https://placehold.co/40x40.png?text=AM"
    },
    {
        name: "Yaa Boateng",
        phone: "233554443322",
        address: "Cape Coast, Central Region",
        gestationalAge: "32 weeks",
        status: "Active",
        avatar: "https://placehold.co/40x40.png?text=YB"
    },
];

const timeSlots = [
  { time: "8:00 AM - 9:00 AM", available: 1, capacity: 3 },
  { time: "9:00 AM - 10:00 AM", available: 3, capacity: 3 },
  { time: "10:00 AM - 11:00 AM", available: 3, capacity: 3 },
  { time: "11:00 AM - 12:00 PM", available: 2, capacity: 3 },
  { time: "12:00 PM - 1:00 PM", available: 0, capacity: 3 },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState(appointmentsData);
  const [open, setOpen] = useState(false);
  const [clientList, setClientList] = useState(initialClientList);
  const [addClientDialogOpen, setAddClientDialogOpen] = useState(false);

  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [appointmentType, setAppointmentType] = useState<string | null>('Review');
  const [date, setDate] = useState<Date>(new Date());
  
  const [supportDialogOpen, setSupportDialogOpen] = useState(false);
  const [supportDescription, setSupportDescription] = useState('');
  const [polishedDescription, setPolishedDescription] = useState('');
  const [contactMethod, setContactMethod] = useState('email');
  const [isPolishing, setIsPolishing] = useState(false);
  const [isSending, setIsSending] = useState(false);
  
  // Hardcoded current user for demonstration purposes
  const currentUser = useMemo(() => usersData.find(u => u.email.toLowerCase() === 'jakjoejoe@gmail.com'), []);
  const userFirstName = currentUser?.name.split(' ')[0];
  const userAvatarText = currentUser?.name.split(' ').map(n => n[0]).join('').toUpperCase();


  const handleClientAdded = (newClient: Client) => {
    setClientList(prev => [...prev, newClient]);
    setSelectedClient(newClient.name);
    setAddClientDialogOpen(false); // Close the add client dialog
    setOpen(true); // Re-open the schedule appointment dialog
  };

  const handleBookAppointment = () => {
    if (selectedClient && selectedTime && appointmentType && date) {
      const clientData = clientList.find(c => c.name === selectedClient);
      if (clientData) {
        const newAppointment = {
          client: clientData.name,
          phone: clientData.phone,
          time: selectedTime,
          type: appointmentType,
          status: 'pending', 
        };
        // This is a temporary solution. In a real app, you'd call an API.
        // For now, we'll just log it and show a toast.
        console.log("New Appointment Booked:", newAppointment);
        
        // You might want to update a global state or refetch appointments here.
        // For this example, let's just show a success message.
        toast({
          title: "Appointment Booked!",
          description: `${clientData.name}'s ${appointmentType} is scheduled for ${selectedTime} on ${format(date, "PPP")}.`,
          variant: 'success',
        });

        // Reset form and close dialog
        setSelectedClient(null);
        setSelectedTime(null);
        setAppointmentType('Review');
        setDate(new Date());
        setOpen(false);
      }
    } else {
        toast({
            title: "Incomplete Information",
            description: "Please select a client, date, time, and appointment type.",
            variant: "destructive",
        });
    }
  };

  const handlePolishRequest = async () => {
    if (!supportDescription) return;
    setIsPolishing(true);
    try {
      const result = await polishSupportRequest({ description: supportDescription });
      setPolishedDescription(result.polishedDescription);
    } catch (error) {
      console.error(error);
      toast({
        title: "AI Polish Failed",
        description: "Could not polish the message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsPolishing(false);
    }
  };

  const handleSendSupportRequest = async () => {
    const finalDescription = polishedDescription || supportDescription;
    if (!finalDescription) {
      toast({
        title: "Cannot Send",
        description: "Please enter a description of your issue.",
        variant: "destructive",
      });
      return;
    }
    setIsSending(true);
    // In a real app, you would integrate with an email/SMS service here.
    // For now, we simulate the sending process.
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log("Support Request Sent:", {
      description: finalDescription,
      contactMethod,
    });
    
    setIsSending(false);
    setSupportDialogOpen(false);
    setSupportDescription('');
    setPolishedDescription('');
    toast({
      title: "Support Request Sent!",
      description: "Our team will get back to you shortly.",
      variant: 'success',
    });
  };

  const navItems = [
    { href: '/dashboard', icon: Home, label: 'Dashboard' },
    { href: '/dashboard/appointments', icon: Calendar, label: 'Appointments' },
    { href: '/dashboard/clients', icon: Users, label: 'Clients' },
    { href: '/dashboard/reminders', icon: MessageSquareHeart, label: 'SMS Reminders' },
    { href: '/dashboard/reporting', icon: LineChart, label: 'Reporting' },
    { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
  ];

  const pageInfo = useMemo(() => {
    switch (pathname) {
      case '/dashboard':
        return { title: 'Dashboard', description: 'Welcome to your analytics dashboard.' };
      case '/dashboard/appointments':
        return { title: "Today's Appointments", description: `Schedule overview for ${format(new Date(), 'EEEE, MMMM d, yyyy')}` };
      case '/dashboard/clients':
        return { title: 'Clients', description: 'Manage your clients and their information.' };
      case '/dashboard/clients/import-log':
        return { title: 'Clients', description: 'History of all bulk client imports from CSV files.' };
      case '/dashboard/reminders':
        return { title: 'SMS Reminders', description: 'Generate and send SMS reminders to clients.' };
      case '/dashboard/reporting':
        return { title: 'Reporting', description: 'View analytics and generate reports.' };
      case '/dashboard/settings':
        return { title: 'Settings', description: 'Manage system settings and user roles.' };
      default:
        return { title: 'Dashboard', description: '' };
    }
  }, [pathname]);

  return (
    <>
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-card md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center px-4 lg:h-[60px] lg:px-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
              <AppLogo />
            </Link>
          </div>
          <div className="flex-1">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                    { 'bg-muted text-primary': pathname === item.href || pathname.startsWith(`${item.href}/`) }
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="mt-auto p-4">
           <Dialog open={supportDialogOpen} onOpenChange={setSupportDialogOpen}>
            <Card>
              <CardHeader className="p-2 pt-0 md:p-4">
                <CardTitle>Need Help?</CardTitle>
                <CardDescription>
                  Contact support for any questions or issues you might have.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-2 pt-0 md:p-4 md:pt-0">
                  <DialogTrigger asChild>
                    <Button size="sm" className="w-full">
                      Contact Support
                    </Button>
                  </DialogTrigger>
              </CardContent>
            </Card>
              <DialogContent className="sm:max-w-[520px]">
                <DialogHeader>
                  <DialogTitle>Contact Support</DialogTitle>
                  <DialogDescription>
                    Describe your issue below. Use our AI to polish your request for a faster resolution.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="support-description">Brief Description</Label>
                    <Textarea
                      id="support-description"
                      placeholder="e.g., 'The client table isn't updating after I add a new person.'"
                      value={supportDescription}
                      onChange={(e) => setSupportDescription(e.target.value)}
                    />
                  </div>
                  <Button variant="outline" onClick={handlePolishRequest} disabled={!supportDescription || isPolishing}>
                     {isPolishing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                     Polish with AI
                  </Button>
                  {polishedDescription && (
                    <div className="grid gap-2">
                       <Label>Polished Description</Label>
                       <Textarea
                         readOnly
                         value={polishedDescription}
                         className="bg-muted"
                         rows={4}
                       />
                    </div>
                  )}
                  <div className="grid gap-2">
                    <Label>Preferred Contact Method</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <Button variant={contactMethod === 'email' ? 'default' : 'outline'} className="flex flex-col h-20 gap-1" onClick={() => setContactMethod('email')}>
                            <Mail className="h-6 w-6" />
                            <span className="text-xs">Email</span>
                            <span className="text-xs font-normal text-muted-foreground">jakjoejoe@gmail.com</span>
                        </Button>
                        <Button variant={contactMethod === 'sms' ? 'default' : 'outline'} className="flex flex-col h-20 gap-1" onClick={() => setContactMethod('sms')}>
                            <MessageSquare className="h-6 w-6" />
                            <span className="text-xs">SMS</span>
                            <span className="text-xs font-normal text-muted-foreground">233242737120</span>
                        </Button>
                        <Button variant={contactMethod === 'whatsapp' ? 'default' : 'outline'} className="flex flex-col h-20 gap-1" onClick={() => setContactMethod('whatsapp')}>
                            <Phone className="h-6 w-6" />
                            <span className="text-xs">WhatsApp</span>
                            <span className="text-xs font-normal text-muted-foreground">233242737120</span>
                        </Button>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setSupportDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleSendSupportRequest} disabled={isSending}>
                     {isSending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                     Send Request
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="flex h-20 items-center gap-4 border-b bg-card px-4 lg:h-24 lg:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                <Home className="h-5 w-5" />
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
                      { 'bg-muted text-foreground': pathname === item.href }
                    )}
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
                      <Button size="sm" className="w-full" onClick={() => setSupportDialogOpen(true)}>
                        Contact Support
                      </Button>
                    </CardContent>
                  </Card>
              </div>
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1">
             <div>
                <h1 className="text-2xl font-bold tracking-tight">{pageInfo.title}</h1>
                <p className="text-muted-foreground">{pageInfo.description}</p>
             </div>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Schedule Appointment
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl bg-white rounded-lg p-0">
                <DialogHeader className="p-6 pb-0">
                  <DialogTitle>Schedule New Appointment</DialogTitle>
                </DialogHeader>
                <CardContent className="grid md:grid-cols-2 gap-6 p-6">
                  <div className="flex flex-col gap-4">
                     <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                          <Users className="h-5 w-5 text-primary" />
                          <h3 className="text-lg font-semibold">Select Client</h3>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => { setOpen(false); setAddClientDialogOpen(true); }}>
                          <PlusCircle className="h-4 w-4 mr-2" />
                          New Client
                      </Button>
                     </div>
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="Search client..." className="pl-8" />
                    </div>
                    <ScrollArea className="h-96 flex-grow rounded-md border">
                      <div className="p-2">
                          {clientList.map((client, index) => (
                              <div key={client.phone}>
                                  <div
                                      className={cn("p-3 rounded-md cursor-pointer hover:bg-muted", selectedClient === client.name && "bg-muted border border-primary")}
                                      onClick={() => setSelectedClient(client.name)}
                                  >
                                      <p className="font-semibold">{client.name}</p>
                                      <p className="text-sm text-muted-foreground">{client.phone}</p>
                                      <p className="text-sm text-muted-foreground">{client.address}</p>
                                  </div>
                                  {index < clientList.length - 1 && <Separator />}
                              </div>
                          ))}
                      </div>
                    </ScrollArea>
                  </div>

                  <div className="space-y-4 flex flex-col">
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-primary" />
                      <h3 className="text-lg font-semibold">Appointment Details</h3>
                    </div>
                    <div className="grid gap-4 flex-grow">
                      <div className="space-y-2">
                        <Label>Date</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !date && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date ? format(date, "PPP") : <span>Pick a date</span>}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 bg-white" align="start" style={{ zIndex: 99999 }}>
                              <Calendar
                                mode="single"
                                selected={date}
                                onSelect={(d) => d && setDate(d)}
                              />
                            </PopoverContent>
                          </Popover>
                      </div>
                      <div className="space-y-2">
                        <Label>Appointment Type</Label>
                        <Select onValueChange={setAppointmentType} value={appointmentType || 'Review'}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select appointment type" />
                          </SelectTrigger>
                          <SelectContent className="bg-white">
                            <SelectItem value="Review">Review</SelectItem>
                            <SelectItem value="Immunization">Immunization</SelectItem>
                            <SelectItem value="Scan">Scan</SelectItem>
                            <SelectItem value="Check-up">Check-up</SelectItem>
                            <SelectItem value="routine">Routine Check-up</SelectItem>
                            <SelectItem value="ultrasound">Ultrasound</SelectItem>
                            <SelectItem value="consultation">Consultation</SelectItem>
                            <SelectItem value="lab-tests">Lab Tests</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2 flex flex-col flex-grow">
                        <Label>Available Time Slots</Label>
                        <ScrollArea className="flex-grow">
                          <div className="flex flex-col gap-2 pr-4">
                            {timeSlots.map((slot) => (
                              <div
                                key={slot.time}
                                className={cn(
                                  "rounded-md border p-3 cursor-pointer flex justify-between items-center",
                                  selectedTime === slot.time && "border-primary ring-2 ring-primary",
                                  slot.available === 0 ? "opacity-50 cursor-not-allowed bg-muted" : "hover:bg-muted"
                                )}
                                onClick={() => slot.available > 0 && setSelectedTime(slot.time)}
                              >
                                <span className="font-semibold">{slot.time}</span>
                                {slot.available > 0 ? (
                                  <span className="text-sm text-green-600 font-semibold">{slot.available} slots available</span>
                                ) : (
                                  <span className="text-sm text-red-500 font-semibold">Full</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    </div>
                    <Button onClick={handleBookAppointment} className="w-full">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Book Appointment
                    </Button>
                  </div>
                </CardContent>
                <DialogFooter className="p-6 pt-0">
                  <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                  </DialogClose>
                </DialogFooter>
            </DialogContent>
          </Dialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 rounded-full p-1 pr-3">
                <Avatar>
                    <AvatarFallback>{userAvatarText || 'U'}</AvatarFallback>
                </Avatar>
                <span className="sr-only sm:not-sr-only">Welcome, {userFirstName}</span>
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
        </header>
        <main className="flex flex-1 flex-col gap-2 p-4 lg:gap-4 lg:p-6 bg-background">
          {children}
        </main>
      </div>
    </div>
     <Dialog open={addClientDialogOpen} onOpenChange={(isOpen) => { setAddClientDialogOpen(isOpen); if (!isOpen) setOpen(true); }}>
        <AddClientDialog onClientAdded={handleClientAdded} onDialogClose={() => { setAddClientDialogOpen(false); setOpen(true); }} />
     </Dialog>
    </>
  );
}
