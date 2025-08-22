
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
  AlertTriangle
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
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { useEffect, useState, useMemo } from "react";
import { appointmentsData } from "@/lib/data";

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

  const { completedAppointments, totalAppointments } = useMemo(() => {
    const completed = appointmentsData.filter(a => a.status === 'completed').length;
    const total = appointmentsData.length;
    return { completedAppointments: completed, totalAppointments: total };
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Today's Appointments
            </CardTitle>
            <CalendarCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {completedAppointments} of {totalAppointments}
            </div>
            <p className="text-xs text-muted-foreground">
              {totalAppointments - completedAppointments} remaining
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Upcoming Appointments
            </CardTitle>
            <CalendarClock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">45</div>
            <p className="text-xs text-muted-foreground">
              in the next 7 days
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clients Due</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">
              for check-up this week
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Visits</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              Missed scheduled appointments
            </p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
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
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <div className="font-medium">Jane Doe</div>
                    <div className="hidden text-sm text-muted-foreground md:inline">
                      jane.doe@email.com
                    </div>
                  </TableCell>
                  <TableCell className="text-right">2024-07-25</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <div className="font-medium">John Smith</div>
                    <div className="hidden text-sm text-muted-foreground md:inline">
                      john.smith@email.com
                    </div>
                  </TableCell>
                  <TableCell className="text-right">2024-07-25</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <div className="font-medium">Emily White</div>
                    <div className="hidden text-sm text-muted-foreground md:inline">
                      emily.white@email.com
                    </div>
                  </TableCell>
                  <TableCell className="text-right">2024-07-24</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                     <div className="font-medium">Michael Brown</div>
                    <div className="hidden text-sm text-muted-foreground md:inline">
                      michael.brown@email.com
                    </div>
                  </TableCell>
                  <TableCell className="text-right">2024-07-23</TableCell>
                </TableRow>
                 <TableRow>
                  <TableCell>
                    <div className="font-medium">Sarah Green</div>
                    <div className="hidden text-sm text-muted-foreground md:inline">
                      sarah.green@email.com
                    </div>
                  </TableCell>
                  <TableCell className="text-right">2024-07-22</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
