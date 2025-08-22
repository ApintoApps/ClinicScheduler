

'use client';

import { PlusCircle, Search, Users, Clock, Calendar as CalendarIcon, MoreHorizontal, Eye, FileDown, ListFilter, MessageSquareHeart } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useState, useMemo, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"
import { format, isSameDay } from "date-fns"
import { appointmentsData, initialClientsData, Client as ClientType, Appointment as AppointmentType } from "@/lib/data";
import { Separator } from "@/components/ui/separator";
import Image from 'next/image';
import type { DateRange } from "react-day-picker";
import { useToast } from "@/hooks/use-toast"
import { ReminderForm } from "../reminders/reminder-form";


const clientList = [
    {
        name: "Mary Asante",
        phone: "233241234567",
        region: "Kumasi, Ashanti Region",
    },
    {
        name: "Grace Osei",
        phone: "233244567890",
        region: "Accra, Greater Accra",
    },
    {
        name: "Efua Asare",
        phone: "233209876543",
        region: "Ho, Volta Region",
    },
    {
        name: "Akosua Mensah",
        phone: "233201112233",
        region: "Takoradi, Western Region",
    },
    {
        name: "Yaa Boateng",
        phone: "233554443322",
        region: "Cape Coast, Central Region",
    },
];

const timeSlots = [
  { time: "8:00 AM - 9:00 AM", available: 1, capacity: 3 },
  { time: "9:00 AM - 10:00 AM", available: 3, capacity: 3 },
  { time: "10:00 AM - 11:00 AM", available: 3, capacity: 3 },
  { time: "11:00 AM - 12:00 PM", available: 2, capacity: 3 },
  { time: "12:00 PM - 1:00 PM", available: 0, capacity: 3 },
];

const groupAppointmentsByTime = (appointments: typeof appointmentsData) => {
  return appointments.reduce((acc, appointment) => {
    const { time } = appointment;
    if (!acc[time]) {
      acc[time] = [];
    }
    acc[time].push(appointment);
    return acc;
  }, {} as Record<string, typeof appointmentsData>);
};

export default function AppointmentsPage() {
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [appointments, setAppointments] = useState(appointmentsData);
  const [editingAppointment, setEditingAppointment] = useState<AppointmentType | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const { toast } = useToast();
  
  const [selectedClientForDetails, setSelectedClientForDetails] = useState<ClientType | null>(null);
  const [clientDetailsOpen, setClientDetailsOpen] = useState(false);
  
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [date, setDate] = useState<Date>(new Date());
  const [appointmentType, setAppointmentType] = useState<string | null>(null);

  const [appointmentToDelete, setAppointmentToDelete] = useState<AppointmentType | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);
  const [appointmentForReminder, setAppointmentForReminder] = useState<AppointmentType | null>(null);

  useEffect(() => {
    const status = searchParams.get('status');
    const dateParam = searchParams.get('date');

    if (status) {
      setStatusFilter(status);
    }
    if (dateParam) {
        const today = new Date(dateParam);
        setDateRange({ from: today, to: today });
    }
  }, [searchParams]);

  const handleEditOpen = (appointment: AppointmentType) => {
    setEditingAppointment(appointment);
    setSelectedClient(appointment.client);
    setSelectedTime(appointment.time);
    setAppointmentType(appointment.type);
    setDate(appointment.date);
    setEditDialogOpen(true);
  };

  const handleReminderOpen = (appointment: AppointmentType) => {
    setAppointmentForReminder(appointment);
    setReminderDialogOpen(true);
  };
  
  const handleClientDetailsOpen = (appointment: AppointmentType) => {
    const clientData = initialClientsData.find(c => c.phone === appointment.phone);
    if (clientData) {
        setSelectedClientForDetails(clientData);
        setClientDetailsOpen(true);
    }
  };


  const handleUpdateAppointment = () => {
    if (editingAppointment && selectedClient && selectedTime && appointmentType) {
      const updatedAppointments = appointments.map(appt => {
        if (appt.phone === editingAppointment.phone && appt.date === editingAppointment.date) {
          const clientData = clientList.find(c => c.name === selectedClient);
          return {
            ...appt,
            client: selectedClient,
            phone: clientData?.phone || appt.phone,
            time: selectedTime,
            type: appointmentType,
            date: date,
          };
        }
        return appt;
      });
      setAppointments(updatedAppointments);
    }
    setEditDialogOpen(false);
    setEditingAppointment(null);
  };

  const openDeleteDialog = (appointment: AppointmentType) => {
    setAppointmentToDelete(appointment);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteAppointment = () => {
    if (appointmentToDelete) {
        const updatedAppointments = appointments.filter(appt => 
            appt.phone !== appointmentToDelete.phone || 
            appt.date !== appointmentToDelete.date ||
            appt.time !== appointmentToDelete.time
        );
        setAppointments(updatedAppointments);
        setDeleteConfirmOpen(false);
        setAppointmentToDelete(null);
        toast({
            title: "Appointment Cancelled",
            description: `The appointment for ${appointmentToDelete.client} has been cancelled.`,
            variant: "destructive",
        });
    }
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter(appointment => {
      const lowercasedSearchTerm = searchTerm.toLowerCase();
      const clientMatch = appointment.client.toLowerCase().includes(lowercasedSearchTerm);
      const typeMatch = typeFilter === 'All' || appointment.type === typeFilter;
      const statusMatch = statusFilter === 'All' || appointment.status === statusFilter;

      let dateMatch = true;
      if (dateRange?.from && !dateRange.to) { // Single day selected
        dateMatch = isSameDay(appointment.date, dateRange.from);
      } else if (dateRange?.from && dateRange?.to) { // Date range selected
        const from = new Date(dateRange.from);
        from.setHours(0, 0, 0, 0); // Start of the day
        const to = new Date(dateRange.to);
        to.setHours(23, 59, 59, 999); // End of the day
        dateMatch = appointment.date >= from && appointment.date <= to;
      }
      
      return clientMatch && typeMatch && statusMatch && dateMatch;
    });
  }, [appointments, searchTerm, typeFilter, statusFilter, dateRange]);

  const groupedAppointments = useMemo(() => groupAppointmentsByTime(filteredAppointments), [filteredAppointments]);

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'due':
        return 'default';
      case 'completed':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'overdue':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'due':
        return 'bg-green-500 hover:bg-green-600 text-primary-foreground';
      case 'completed':
        return 'bg-blue-500 hover:bg-blue-600 text-primary-foreground';
      case 'pending':
        return 'bg-gray-200 text-gray-800';
      case 'overdue':
        return 'bg-red-500 hover:bg-red-600 text-primary-foreground';
      default:
        return '';
    }
  };

  const downloadAsCSV = (data: AppointmentType[], filename: string) => {
    if (data.length === 0) {
      toast({
        title: "No data to download",
        description: "The current filter has no results.",
        variant: "destructive"
      });
      return;
    }
    const headers = ['client', 'phone', 'date', 'time', 'type', 'status'];
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(header => {
            let cell: any;
            if (header === 'date') {
                cell = format(row[header as keyof AppointmentType] as Date, 'yyyy-MM-dd');
            } else {
                cell = row[header as keyof AppointmentType];
            }
            
            if (typeof cell === 'string' && cell.includes(',')) {
                cell = `"${cell}"`;
            }
            return cell;
        }).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
        URL.revokeObjectURL(link.href);
    }
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search appointments..." className="pl-8 w-64" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
                 <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="gap-2">
                        <ListFilter className="h-4 w-4" />
                        Filter
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                        <div className="p-4 space-y-4">
                            <div className="space-y-2">
                                <Label>Filter by Type</Label>
                                <Select value={typeFilter} onValueChange={setTypeFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Filter by type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All">All Types</SelectItem>
                                        <SelectItem value="Review">Review</SelectItem>
                                        <SelectItem value="Immunization">Immunization</SelectItem>
                                        <SelectItem value="Scan">Scan</SelectItem>
                                        <SelectItem value="Check-up">Check-up</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Filter by Status</Label>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Filter by status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All">All Statuses</SelectItem>
                                        <SelectItem value="due">Due</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="overdue">Overdue</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Filter by Date Range</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            id="date"
                                            variant={"outline"}
                                            className={cn(
                                                "w-full justify-start text-left font-normal",
                                                !dateRange && "text-muted-foreground"
                                            )}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {dateRange?.from ? (
                                                dateRange.to ? (
                                                    <>
                                                        {format(dateRange.from, "LLL dd, y")} -{" "}
                                                        {format(dateRange.to, "LLL dd, y")}
                                                    </>
                                                ) : (
                                                    format(dateRange.from, "LLL dd, y")
                                                )
                                            ) : (
                                                <span>Pick a date range</span>
                                            )}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            initialFocus
                                            mode="range"
                                            defaultMonth={dateRange?.from}
                                            selected={dateRange}
                                            onSelect={setDateRange}
                                            numberOfMonths={2}
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </div>
                    </PopoverContent>
                </Popover>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" className="gap-1" onClick={() => downloadAsCSV(filteredAppointments, 'appointments_export')}>
                  <FileDown className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Export</span>
              </Button>
              <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="icon">
                    <PlusCircle className="h-4 w-4" />
                    <span className="sr-only">Schedule Appointment</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl bg-white rounded-lg p-0">
                  {/* Add New Appointment Dialog Content Here, same as in layout previously */}
                </DialogContent>
              </Dialog>
            </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-6">
          {Object.keys(groupedAppointments).length > 0 ? (
            Object.entries(groupedAppointments).map(([time, appointments]) => (
              <div key={time}>
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span className="font-semibold">{time}</span>
                  </div>
                  <Badge variant="outline">{appointments.length} appointments</Badge>
                </div>
                <div className="space-y-3">
                  {appointments.map((appointment, index) => (
                    <Card key={`${appointment.phone}-${index}`} className="bg-card hover:bg-muted transition-colors rounded-lg">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div>
                            <p className="font-bold text-card-foreground">{appointment.client}</p>
                            <p className="text-sm text-muted-foreground">{appointment.phone}</p>
                            <p className="text-sm text-muted-foreground">{format(appointment.date, "PPP")}</p>
                          </div>
                          <Badge variant="secondary">{appointment.type}</Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={getStatusBadgeVariant(appointment.status)} className={cn(getStatusBadgeClass(appointment.status))}>
                            {appointment.status}
                          </Badge>
                          <Dialog>
                            <DialogTrigger asChild>
                               <Button variant="ghost" size="icon">
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">View Details</span>
                               </Button>
                            </DialogTrigger>
                            <DialogContent className="bg-white rounded-lg">
                               <DialogHeader>
                                 <DialogTitle>Appointment Details</DialogTitle>
                               </DialogHeader>
                               <CardContent>
                                <p><strong>Client:</strong> {appointment.client}</p>
                                <p><strong>Phone:</strong> {appointment.phone}</p>
                                <p><strong>Date:</strong> {format(appointment.date, "PPP")}</p>
                                <p><strong>Time:</strong> {appointment.time}</p>
                                <p><strong>Type:</strong> {appointment.type}</p>
                                <p><strong>Status:</strong> {appointment.status}</p>
                               </CardContent>
                            </DialogContent>
                          </Dialog>
                           <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <MoreHorizontal className="h-4 w-4" />
                                    <span className="sr-only">More actions</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onSelect={() => handleEditOpen(appointment)}>Reschedule</DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => handleClientDetailsOpen(appointment)}>Client Details</DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => handleReminderOpen(appointment)}>Send Reminder</DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => openDeleteDialog(appointment)} className="text-destructive">Cancel Appointment</DropdownMenuItem>
                            </DropdownMenuContent>
                           </DropdownMenu>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))
          ) : (
             <div className="text-center py-10">
                <p className="text-muted-foreground">No appointments found for the selected criteria.</p>
             </div>
          )}
        </div>
      </CardContent>
    </Card>

    <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
      <DialogContent className="max-w-4xl bg-white rounded-lg p-0">
          <DialogHeader className="p-6 pb-0">
              <DialogTitle>Reschedule Appointment</DialogTitle>
          </DialogHeader>
          {editingAppointment && (
              <>
              <CardContent className="grid md:grid-cols-2 gap-6 p-6">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      <h3 className="text-lg font-semibold">Select Client</h3>
                    </div>
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="Search client..." className="pl-8" defaultValue={editingAppointment.client} />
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
                                      <p className="text-sm text-muted-foreground">{client.region}</p>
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
                            <PopoverContent className="w-auto p-0 bg-white" align="start">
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
                        <Select onValueChange={setAppointmentType} value={appointmentType || ''}>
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
                                  slot.available === 0 && slot.time !== editingAppointment.time ? "opacity-50 cursor-not-allowed bg-muted" : "hover:bg-muted"
                                )}
                                onClick={() => (slot.available > 0 || slot.time === editingAppointment.time) && setSelectedTime(slot.time)}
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
                  </div>
              </CardContent>
              <DialogFooter className="p-6 pt-0">
                  <Button variant="outline" onClick={() => setEditDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleUpdateAppointment}>Save Changes</Button>
              </DialogFooter>
              </>
          )}
      </DialogContent>
    </Dialog>

    <Dialog open={clientDetailsOpen} onOpenChange={setClientDetailsOpen}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Client Details</DialogTitle>
                <DialogDescription>
                    Full information for {selectedClientForDetails?.name}.
                </DialogDescription>
            </DialogHeader>
            {selectedClientForDetails && (
                <div className="grid gap-4 py-4">
                    <div className="flex items-center gap-4">
                         <Image src={selectedClientForDetails.avatar} alt={selectedClientForDetails.name} width={80} height={80} className="rounded-full" data-ai-hint="woman portrait" />
                         <div>
                            <h3 className="text-lg font-bold">{selectedClientForDetails.name}</h3>
                            <p className="text-sm text-muted-foreground">{selectedClientForDetails.phone}</p>
                         </div>
                    </div>
                    <div className="space-y-2">
                        <p><strong>Status:</strong> <Badge variant={
                            selectedClientForDetails.status === "Active" ? "secondary" :
                            selectedClientForDetails.status === "Due" ? "default" :
                            "destructive"
                            } className={
                            selectedClientForDetails.status === "Active" ? 'bg-green-100 text-green-800' :
                            selectedClientForDetails.status === "Due" ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                            }>{selectedClientForDetails.status}</Badge>
                        </p>
                        <p><strong>Address:</strong> {selectedClientForDetails.address}</p>
                        <p><strong>Gest. Age:</strong> {selectedClientForDetails.gestationalAge}</p>
                    </div>
                </div>
            )}
            <DialogFooter>
                <Button variant="outline" onClick={() => setClientDetailsOpen(false)}>Close</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>

    <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you sure you want to cancel this appointment?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently remove the appointment for <strong>{appointmentToDelete?.client}</strong> on {appointmentToDelete && format(appointmentToDelete.date, 'PPP')} at {appointmentToDelete?.time}.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setDeleteConfirmOpen(false)}>Back</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteAppointment}>Cancel Appointment</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>

    {/* Reminder Dialog */}
    <Dialog open={reminderDialogOpen} onOpenChange={setReminderDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Send SMS Reminder</DialogTitle>
                <DialogDescription>
                    Generate and send an SMS reminder for this appointment.
                </DialogDescription>
            </DialogHeader>
            {appointmentForReminder && (
                <ReminderForm
                    selectedClient={{ name: appointmentForReminder.client, phone: appointmentForReminder.phone, address: '', gestationalAge: '', status: '', avatar: '' }}
                    appointmentDetails={`Your ${appointmentForReminder.type} appointment is on ${format(appointmentForReminder.date, 'PPPP')} at ${appointmentForReminder.time}.`}
                    onReminderSent={() => setReminderDialogOpen(false)}
                />
            )}
        </DialogContent>
    </Dialog>
    </>
  )
}
