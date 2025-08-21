import { MoreHorizontal, PlusCircle } from "lucide-react"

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
import {
  RadioGroup,
  RadioGroupItem
} from "@/components/ui/radio-group"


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

export default function AppointmentsPage() {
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
            <DialogContent className="sm:max-w-[800px]">
              <DialogHeader>
                <DialogTitle>Schedule New Appointment</DialogTitle>
                <DialogDescription>
                  Fill in the details to book a new appointment.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="client-name">Client</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a client" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="akwasi-mensah">Akwasi Mensah</SelectItem>
                        <SelectItem value="esi-arthur">Esi Arthur</SelectItem>
                        <SelectItem value="kwame-ofori">Kwame Ofori</SelectItem>
                         <SelectItem value="yaa-boateng">Yaa Boateng</SelectItem>
                         <SelectItem value="kofi-annan">Kofi Annan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="appointment-type">Appointment Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="routine">Routine Check-up</SelectItem>
                        <SelectItem value="ultrasound">Ultrasound</SelectItem>
                        <SelectItem value="consultation">Consultation</SelectItem>
                        <SelectItem value="lab-tests">Lab Tests</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Appointment Date</Label>
                     <Calendar
                        mode="single"
                        className="rounded-md border"
                      />
                  </div>
                </div>
                 <div className="space-y-4">
                   <Label>Time Slot</Label>
                    <RadioGroup defaultValue="9am" className="grid grid-cols-2 gap-4">
                      <div>
                        <RadioGroupItem value="9am" id="9am" className="peer sr-only" />
                        <Label htmlFor="9am" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                          09:00 AM
                        </Label>
                      </div>
                      <div>
                        <RadioGroupItem value="10am" id="10am" className="peer sr-only" />
                        <Label htmlFor="10am" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                          10:00 AM
                        </Label>
                      </div>
                       <div>
                        <RadioGroupItem value="11am" id="11am" className="peer sr-only" />
                        <Label htmlFor="11am" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                          11:00 AM
                        </Label>
                      </div>
                       <div>
                        <RadioGroupItem value="2pm" id="2pm" className="peer sr-only" />
                        <Label htmlFor="2pm" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                          02:00 PM
                        </Label>
                      </div>
                       <div>
                        <RadioGroupItem value="3pm" id="3pm" className="peer sr-only" />
                        <Label htmlFor="3pm" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                          03:00 PM
                        </Label>
                      </div>
                       <div>
                        <RadioGroupItem value="4pm" id="4pm" className="peer sr-only" disabled/>
                        <Label htmlFor="4pm" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary peer-data-[state=disabled]:opacity-50">
                          04:00 PM
                        </Label>
                      </div>
                    </RadioGroup>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline">Cancel</Button>
                <Button type="submit">Schedule</Button>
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
