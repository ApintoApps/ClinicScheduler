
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
import { appointmentsData, initialClientsData } from "@/lib/data";
import { cn } from "@/lib/utils"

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
  const [chartData, setChartData] = useState(initialChartData);

  useEffect(() => {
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

  const { completedAppointments, totalAppointments, dueAppointments, overdueAppointments, pendingAppointments } = useMemo(() => {
    const completed = appointmentsData.filter(a => a.status === 'completed').length;
    const total = appointmentsData.length;
    const due = appointmentsData.filter(a => a.status === 'due').length;
    const overdue = appointmentsData.filter(a => a.status === 'overdue').length;
    const pending = appointmentsData.filter(a => a.status === 'pending').length;

    return { 
      completedAppointments: completed, 
      totalAppointments: total,
      dueAppointments: due,
      overdueAppointments: overdue,
      pendingAppointments: pending
    };
  }, []);

  const recentAppointments = useMemo(() => {
    return appointmentsData.slice(0, 5);
  }, []);

  const appointmentTypeData = useMemo(() => {
    const counts = appointmentsData.reduce((acc, appt) => {
        acc[appt.type] = (acc[appt.type] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, []);

  const clientStatusData = useMemo(() => {
    const counts = initialClientsData.reduce((acc, client) => {
        acc[client.status] = (acc[client.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, []);
  
  const timeSlotData = useMemo(() => {
      const counts = appointmentsData.reduce((acc, appt) => {
          acc[appt.time] = (acc[appt.time] || 0) + 1;
          return acc;
      }, {} as Record<string, number>);
      return Object.entries(counts)
          .map(([time, appointments]) => ({ time, appointments }))
          .sort((a,b) => a.time.localeCompare(b.time));
  }, []);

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
      <div className="grid gap-4 md:gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Weekly Appointments Overview</CardTitle>
            <CardDescription>
              A summary of appointments scheduled for the current week.
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
             <ResponsiveContainer width="100%" height={350}>
                <BarChart data={chartData}>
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
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>Recent Appointments</CardTitle>
              <CardDescription>
                Most recently scheduled appointments.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/dashboard/appointments">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-3">
            {recentAppointments.map((appointment) => (
              <div key={appointment.phone} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Avatar className="hidden h-9 w-9 sm:flex">
                    <AvatarImage src={`https://placehold.co/40x40.png?text=${appointment.client.charAt(0)}`} alt="Avatar" />
                    <AvatarFallback>{appointment.client.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-0.5">
                    <p className="text-sm font-medium leading-none">{appointment.client}</p>
                    <p className="text-xs text-muted-foreground">{appointment.type}</p>
                  </div>
                </div>
                 <Badge variant={getStatusBadgeVariant(appointment.status)} className={cn('text-xs', getStatusBadgeClass(appointment.status))}>
                    {appointment.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

       {/* New Charts Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <PieChartIcon className="h-5 w-5 text-primary" />
                    Appointment Types
                </CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                        <Pie data={appointmentTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                             {appointmentTypeData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                             ))}
                        </Pie>
                        <Tooltip />
                        <Legend iconSize={10} />
                    </PieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Client Status Overview
                </CardTitle>
            </CardHeader>
            <CardContent>
                 <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                        <Pie data={clientStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} label>
                            {clientStatusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend iconSize={10} />
                    </PieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <BarChartIcon className="h-5 w-5 text-primary" />
                    Popular Time Slots
                </CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={timeSlotData} layout="vertical" margin={{ top: 5, right: 20, left: 50, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="time" type="category" width={100} fontSize={12} />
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
