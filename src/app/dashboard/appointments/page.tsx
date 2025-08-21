
'use client';

import { MoreHorizontal, PlusCircle, Search, Users, Clock, CalendarIcon } from "lucide-react"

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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { useState } from "react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"


const appointments = [
  {
    client: "Akwasi Mensah",
    date: "2024-08-01",
    time: "10:00 AM",
    type: "Routine Check-up",
    status: "Scheduled",
  },
  {
    client: "Esi Arthur",
    date: "2024-07-30",
    time: "02:00 PM",
    type: "Ultrasound",
    status: "Completed",
  },
  {
    client: "Kwame Ofori",
    date: "2024-07-29",
    time: "11:00 AM",
    type: "Consultation",
    status: "Scheduled",
  },
  {
    client: "Yaa Boateng",
    date: "2024-07-28",
    time: "09:00 AM",
    type: "Routine Check-up",
    status: "Cancelled",
  },
  {
    client: "Kofi Annan",
    date: "2024-07-27",
    time: "03:00 PM",
    type: "Lab Tests",
    status: "Completed",
  },
]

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
        name: "Akwasi Mensah",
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
  { time: "8:00 - 9:00 AM", available: true },
  { time: "9:00 - 10:00 AM", available: true },
  { time: "10:00 - 11:00 AM", available: false },
  { time: "11:00 - 12:00 PM", available: true },
  { time: "1:00 - 2:00 PM", available: true },
  { time: "2:00 - 3:00 PM", available: false },
];

export default function AppointmentsPage() {
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [date, setDate] = useState<Date>()

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Appointments</CardTitle>
            <CardDescription>Manage and schedule client appointments.</CardDescription>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Schedule Appointment
                </span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-4xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
                {/* Left Column: Select Client */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Select Client</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Search and select a client for the appointment
                  </p>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search by name or phone number..." className="pl-8" />
                  </div>
                  <ScrollArea className="h-64 rounded-md border">
                    <div className="p-2">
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
                <div className="space-y-4">
                   <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Appointment Details</h3>
                  </div>
                   <p className="text-sm text-muted-foreground">
                    Select date, time slot, and appointment type
                  </p>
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
                        <PopoverContent className="w-auto p-0">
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
                    <Label>Time Slot</Label>
                    <div className="space-y-2">
                      {timeSlots.map((slot) => (
                        <div
                           key={slot.time}
                          className={cn(
                            "flex items-center justify-between rounded-md border p-3 cursor-pointer",
                            selectedTime === slot.time && "border-primary",
                            !slot.available && "opacity-50 cursor-not-allowed"
                          )}
                           onClick={() => slot.available && setSelectedTime(slot.time)}
                        >
                          <span>{slot.time}</span>
                          <Badge
                            variant={slot.available ? "secondary" : "destructive"}
                            className={cn(slot.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')}
                           >
                            {slot.available ? "Available" : "Full"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                   <div className="space-y-2">
                    <Label>Appointment Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select appointment type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="routine">Routine Check-up</SelectItem>
                        <SelectItem value="ultrasound">Ultrasound</SelectItem>
                        <SelectItem value="consultation">Consultation</SelectItem>
                        <SelectItem value="lab-tests">Lab Tests</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                 <Button type="submit" className="w-full">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Book Appointment
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.map((appointment) => (
              <TableRow key={appointment.client + appointment.date}>
                <TableCell className="font-medium">{appointment.client}</TableCell>
                <TableCell>{appointment.date}</TableCell>
                <TableCell>{appointment.time}</TableCell>
                <TableCell>{appointment.type}</TableCell>
                <TableCell>
                  <Badge variant={
                    appointment.status === "Scheduled" ? "default" :
                    appointment.status === "Completed" ? "secondary" :
                    "destructive"
                  } className={
                    appointment.status === 'Completed' ? 'bg-green-100 text-green-800' :
                    appointment.status === 'Cancelled' ? 'bg-red-100 text-red-800' : ''
                  }>
                    {appointment.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem>Reschedule</DropdownMenuItem>
                      <DropdownMenuItem>Cancel</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter>
        <div className="text-xs text-muted-foreground">
          Showing <strong>1-5</strong> of <strong>{appointments.length}</strong> appointments
        </div>
      </CardFooter>
    </Card>
  )
}
