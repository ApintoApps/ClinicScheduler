
'use client';

import { PlusCircle, Search, Users, Clock, Calendar as CalendarIcon, MoreHorizontal } from "lucide-react"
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
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { useState, useMemo } from "react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"

const appointmentsData = [
  {
    client: "Mary Asante",
    phone: "233241234567",
    time: "8:00 AM - 9:00 AM",
    type: "Review",
    status: "due",
  },
  {
    client: "Grace Osei",
    phone: "233244567890",
    time: "8:00 AM - 9:00 AM",
    type: "Immunization",
    status: "pending",
  },
  {
    client: "Akosua Mensah",
    phone: "233201112233",
    time: "9:00 AM - 10:00 AM",
    type: "Scan",
    status: "completed",
  },
  {
    client: "Ama Boateng",
    phone: "233207654321",
    time: "9:00 AM - 10:00 AM",
    type: "Check-up",
    status: "due",
  },
  {
    client: "Efua Asare",
    phone: "233209876543",
    time: "9:00 AM - 10:00 AM",
    type: "Review",
    status: "pending",
  },
];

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
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [date, setDate] = useState<Date>(new Date());

  const groupedAppointments = useMemo(() => groupAppointmentsByTime(appointmentsData), []);

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'due':
        return 'default';
      case 'completed':
        return 'default';
      case 'pending':
        return 'secondary';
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
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Today's Appointments</h1>
          </div>
          <p className="text-muted-foreground">
            Schedule overview for {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search appointments..." className="pl-8 w-64" />
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Schedule Appointment
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl bg-white rounded-lg">
              <Card className="shadow-none border-0">
                <CardHeader>
                  <CardTitle>Schedule New Appointment</CardTitle>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-6">
                  {/* Left Column: Select Client */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      <h3 className="text-lg font-semibold">Select Client</h3>
                    </div>
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="Search client..." className="pl-8" />
                    </div>
                    <ScrollArea className="h-96 flex-grow rounded-md border">
                      <div className="p-2 space-y-2">
                          {clientList.map(client => (
                               <div key={client.phone}
                                  className={cn("p-3 rounded-md cursor-pointer hover:bg-muted", selectedClient === client.name && "bg-muted border border-primary")}
                                  onClick={() => setSelectedClient(client.name)}
                              >
                                  <p className="font-semibold">{client.name}</p>
                                  <p className="text-sm text-muted-foreground">{client.phone}</p>
                                  <p className="text-sm text-muted-foreground">{client.region}</p>
                              </div>
                          ))}
                      </div>
                    </ScrollArea>
                  </div>

                  {/* Right Column: Appointment Details */}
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
                          <PopoverContent className="w-auto p-0 bg-white">
                            <Calendar
                              mode="single"
                              selected={date}
                              onSelect={setDate}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="space-y-2">
                        <Label>Appointment Type</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select appointment type" />
                          </SelectTrigger>
                          <SelectContent className="bg-white">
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
                     <Button type="submit" className="w-full">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Book Appointment
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </DialogContent>
          </Dialog>
        </div>
      </header>
      
      <div className="space-y-6">
        {Object.entries(groupedAppointments).map(([time, appointments]) => (
          <div key={time}>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span className="font-semibold">{time}</span>
              </div>
              <Badge variant="outline">{appointments.length} appointments</Badge>
            </div>
            <div className="space-y-3">
              {appointments.map((appointment) => (
                <Card key={appointment.phone} className="bg-card hover:bg-muted transition-colors rounded-lg">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="font-bold text-card-foreground">{appointment.client}</p>
                        <p className="text-sm text-muted-foreground">{appointment.phone}</p>
                      </div>
                      <Badge variant="secondary">{appointment.type}</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant={getStatusBadgeVariant(appointment.status)} className={cn(getStatusBadgeClass(appointment.status))}>
                        {appointment.status}
                      </Badge>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">View</Button>
                        </DialogTrigger>
                        <DialogContent className="bg-white rounded-lg">
                           {/* View details would go here */}
                           <CardHeader>
                             <CardTitle>Appointment Details</CardTitle>
                           </CardHeader>
                           <CardContent>
                            <p><strong>Client:</strong> {appointment.client}</p>
                            <p><strong>Phone:</strong> {appointment.phone}</p>
                            <p><strong>Time:</strong> {appointment.time}</p>
                            <p><strong>Type:</strong> {appointment.type}</p>
                            <p><strong>Status:</strong> {appointment.status}</p>
                           </CardContent>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
