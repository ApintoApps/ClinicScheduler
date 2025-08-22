
'use client';

import { PlusCircle, Search, Users, Clock, Calendar as CalendarIcon, MoreHorizontal, Eye } from "lucide-react"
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
import { appointmentsData } from "@/lib/data";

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
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredAppointments = useMemo(() => {
    return appointmentsData.filter(appointment => {
      const lowercasedSearchTerm = searchTerm.toLowerCase();
      const clientMatch = appointment.client.toLowerCase().includes(lowercasedSearchTerm);
      const typeMatch = typeFilter === 'All' || appointment.type === typeFilter;
      const statusMatch = statusFilter === 'All' || appointment.status === statusFilter;
      return clientMatch && typeMatch && statusMatch;
    });
  }, [searchTerm, typeFilter, statusFilter]);

  const groupedAppointments = useMemo(() => groupAppointmentsByTime(filteredAppointments), [filteredAppointments]);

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
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
            <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search appointments..." className="pl-8 w-64" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[180px]">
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
            <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="All">All Statuses</SelectItem>
                    <SelectItem value="due">Due</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
            </Select>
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
                           <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <MoreHorizontal className="h-4 w-4" />
                                    <span className="sr-only">More actions</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem>Edit</DropdownMenuItem>
                                <DropdownMenuItem>Client Details</DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive">Cancel Appointment</DropdownMenuItem>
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
                <p className="text-muted-foreground">No appointments found.</p>
             </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
