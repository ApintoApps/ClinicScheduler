
'use client';

import {
  Activity,
  ArrowUpRight,
  CalendarCheck,
  CalendarClock,
  CircleUser,
  CreditCard,
  DollarSign,
  Menu,
  Package2,
  Search,
  Users,
  AlertTriangle,
  PieChart as PieChartIcon,
  AreaChart as AreaChartIcon,
  BarChart as BarChartIcon
} from "lucide-react"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import Link from "next/link"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Pie, Tooltip, Legend, CartesianGrid, Area, Cell, Sector, PieChart, AreaChart } from "recharts"
import { useEffect, useState, useMemo } from "react";
import { useAppointmentManager } from "@/hooks/use-appointment-manager";
import { cn, getStatusBadgeClass, utcToZonedTime } from "@/lib/utils"
import { ScrollArea } from "@/components/ui/scroll-area";
import { useClientManager } from "@/hooks/use-client-manager";
import type { Appointment, AppointmentStatus, Client } from "@/lib/data"
import { isSameDayInUTC } from "@/lib/utils";

type EnrichedAppointment = Appointment & {
  client: Client | undefined;
  status: AppointmentStatus | undefined;
}


const initialChartData = [
  { name: "Mon", total: 0 },
  { name: "Tue", total: 0 },
  { name: "Wed", total: 0 },
  { name: "Thu", total: 0 },
  { name: "Fri", total: 0 },
  { name: "Sat", total: 0 },
  { name: "Sun", total: 0 },
]

export default function Dashboard() {
  const [isClient, setIsClient] = useState(false);
  const [chartData, setChartData] = useState(initialChartData);
  const { appointments, appointmentStatuses } = useAppointmentManager();
  const { clients, getClientById } = useClientManager();

  useEffect(() => {
    setIsClient(true);
    // Avoid hydration mismatch by generating random data on the client
    setChartData([
      { name: "Mon", total: Math.floor(Math.random() * 20) + 5 },
      { name: "Tue", total: Math.floor(Math.random() * 20) + 5 },
      { name: "Wed", total: Math.floor(Math.random() * 20) + 5 },
      { name: "Thu", total: Math.floor(Math.random() * 20) + 5 },
      { name: "Fri", total: Math.floor(Math.random() * 20) + 5 },
      { name: "Sat", total: Math.floor(Math.random() * 20) + 5 },
      { name: "Sun", total: Math.floor(Math.random() * 20) + 5 },
    ]);
  }, []);

  const enrichedAppointments = useMemo(() => {
    return appointments.map(appt => ({
        ...appt,
        client: getClientById(appt.clientId),
        status: appointmentStatuses.find(s => s.id === appt.appointmentStatusId)
    }));
  }, [appointments, getClientById, appointmentStatuses]);
  
  const { completedAppointments, totalAppointments, dueAppointments, overdueAppointments, pendingAppointments } = useMemo(() => {
    if (!isClient) {
        return { completedAppointments: 0, totalAppointments: 0, dueAppointments: 0, overdueAppointments: 0, pendingAppointments: 0 };
    }
    const today = utcToZonedTime(new Date());

    const todaysAppointments = enrichedAppointments.filter(a => isSameDayInUTC(utcToZonedTime(a.date), today));

    const completed = todaysAppointments.filter(a => a.status?.name === 'Completed').length;
    const total = todaysAppointments.length;
    
    const dueStatusId = appointmentStatuses.find(s => s.name === 'Due')?.id;
    const overdueStatusId = appointmentStatuses.find(s => s.name === 'Overdue')?.id;
    const pendingStatusId = appointmentStatuses.find(s => s.name === 'Pending')?.id;

    const due = appointments.filter(a => a.appointmentStatusId === dueStatusId).length;
    const overdue = appointments.filter(a => a.appointmentStatusId === overdueStatusId).length;
    const pending = appointments.filter(a => a.appointmentStatusId === pendingStatusId).length;

    return { 
      completedAppointments: completed, 
      totalAppointments: total,
      dueAppointments: due,
      overdueAppointments: overdue,
      pendingAppointments: pending
    };
  }, [enrichedAppointments, appointments, appointmentStatuses, isClient]);

  const upcomingAppointments = useMemo(() => {
    const pendingStatusId = appointmentStatuses.find(s => s.name === 'Pending')?.id;
    const dueStatusId = appointmentStatuses.find(s => s.name === 'Due')?.id;
    
    return enrichedAppointments
      .filter(appointment => [pendingStatusId, dueStatusId].includes(appointment.appointmentStatusId))
      .sort((a, b) => utcToZonedTime(a.date).getTime() - utcToZonedTime(b.date).getTime())
      .slice(0, 5);
  }, [enrichedAppointments, appointmentStatuses]);


  const timeSlotData = useMemo(() => {
      const counts = appointments.reduce((acc, appt) => {
          acc[appt.time] = (acc[appt.time] || 0) + 1;
          return acc;
      }, {} as Record<string, number>);
      return Object.entries(counts)
          .map(([time, appointments]) => ({ time, appointments }))
          .sort((a,b) => a.time.localeCompare(b.time));
  }, [appointments]);

  const newClientData = useMemo(() => {
    // This is mock data for demonstration
    return [
      { month: 'Jan', newClients: 4 },
      { month: 'Feb', newClients: 3 },
      { month: 'Mar', newClients: 5 },
      { month: 'Apr', newClients: 7 },
      { month: 'May', newClients: 6 },
      { month: 'Jun', newClients: 8 },
    ];
  }, []);
  
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];


  const getStatusBadgeVariant = (status?: string) => {
    if (!status) return 'outline';
    switch (status.toLowerCase()) {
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

  if (!isClient) {
    return null; // or a loading skeleton
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link href={`/dashboard/appointments?date=${new Date().toISOString().split('T')[0]}`}>
          <Card className="border-0 border-l-4 border-blue-500 shadow-md h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Today's Appointments
              </CardTitle>
              <CalendarCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-500">
                {completedAppointments} of {totalAppointments}
              </div>
              <p className="text-xs text-muted-foreground">
                {totalAppointments - completedAppointments} remaining
              </p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/appointments?status=pending">
          <Card className="border-0 border-l-4 border-gray-800 shadow-md h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Upcoming Appointments
              </CardTitle>
              <CalendarClock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-800">{pendingAppointments}</div>
              <p className="text-xs text-muted-foreground">
                in the next 7 days
              </p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/appointments?status=due">
          <Card className="border-0 border-l-4 border-green-500 shadow-md h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clients Due</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">{dueAppointments}</div>
              <p className="text-xs text-muted-foreground">
                for check-up this week
              </p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/appointments?status=overdue">
          <Card className="border-0 border-l-4 border-red-500 shadow-md h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue Visits</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">{overdueAppointments}</div>
              <p className="text-xs text-muted-foreground">
                Missed scheduled appointments
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="xl:col-span-2 h-96">
          <CardHeader>
            <CardTitle>Weekly Overview</CardTitle>
            <CardDescription>
              A summary of appointments scheduled for the current week.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                  <XAxis
                    dataKey="name"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value}`}
                  />
                  <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="h-96 flex flex-col">
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>Upcoming</CardTitle>
              <CardDescription>
                Your next scheduled appointments.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/dashboard/appointments?status=pending">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-3 flex-grow">
            <ScrollArea className="h-full">
              {upcomingAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg mb-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="hidden h-9 w-9 sm:flex">
                      <AvatarImage src={`https://placehold.co/40x40.png?text=${appointment.client?.name.charAt(0)}`} alt="Avatar" />
                      <AvatarFallback>{appointment.client?.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="grid gap-0.5">
                      <p className="text-sm font-medium leading-none">{appointment.client?.name}</p>
                      <p className="text-xs text-muted-foreground">{appointment.type}</p>
                    </div>
                  </div>
                  <Badge variant={getStatusBadgeVariant(appointment.status?.name)} className={cn('text-xs', getStatusBadgeClass(appointment.status?.name))}>
                      {appointment.status?.name}
                  </Badge>
                </div>
              ))}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

       {/* New Charts Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <BarChartIcon className="h-5 w-5 text-primary" />
                    Popular Time Slots
                </CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={timeSlotData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="time" type="category" width={80} fontSize={12} />
                        <Tooltip />
                        <Bar dataKey="appointments" fill="hsl(var(--primary))" background={{ fill: '#eee' }} />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <AreaChartIcon className="h-5 w-5 text-primary" />
                    New Client Growth
                </CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={newClientData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" fontSize={12} />
                        <YAxis fontSize={12} />
                        <Tooltip />
                        <Area type="monotone" dataKey="newClients" stroke="hsl(var(--primary))" fill="hsl(var(--primary), 0.3)" />
                    </AreaChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>

      </div>
    </div>
  )
}

    