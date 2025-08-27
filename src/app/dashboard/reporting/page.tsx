
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ListFilter, FileDown, Search, Calendar as CalendarIcon } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Client, Appointment, User, ClientStatus, AppointmentStatus, UserStatus, AppointmentType } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn, getClientStatusBadgeClass, getStatusBadgeClass, utcToZonedTime } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useClientManager } from '@/hooks/use-client-manager';
import { useAppointmentManager } from '@/hooks/use-appointment-manager';
import { useUserManager } from '@/hooks/use-user-manager';
import { useSettingsManager } from '@/hooks/use-settings-manager';
import { DownloadReportDialog } from './download-report-dialog';

type EnrichedClient = Client & { status: ClientStatus | undefined };
type EnrichedAppointment = Appointment & { client: Client | undefined; status: AppointmentStatus | undefined; type: AppointmentType | undefined; };
type EnrichedUser = User & { status: UserStatus | undefined };

type ClientReportFilters = {
  searchTerm: string;
  status: string[];
};

type AppointmentReportFilters = {
    searchTerm: string;
    status: string[];
    type: string[];
    dateRange: { from?: Date; to?: Date };
};

type UserReportFilters = {
    searchTerm: string;
    role: string[];
    status: string[];
}

export default function ReportingPage() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const { clients, clientStatuses } = useClientManager();
  const { appointments, appointmentStatuses } = useAppointmentManager();
  const { users, userStatuses } = useUserManager();
  const { settings } = useSettingsManager();

  const [activeTab, setActiveTab] = useState('clients');

  const [clientFilters, setClientFilters] = useState<ClientReportFilters>({
    searchTerm: '',
    status: ['Active', 'Transferred', 'Inactive'],
  });
  const [appointmentFilters, setAppointmentFilters] = useState<AppointmentReportFilters>({
      searchTerm: '',
      status: ['due', 'completed', 'pending', 'overdue', 'cancelled'],
      type: settings.appointmentTypes.map(t => t.name),
      dateRange: {},
  });
  const [userFilters, setUserFilters] = useState<UserReportFilters>({
    searchTerm: '',
    role: ['Admin', 'Staff'],
    status: ['Approved', 'Pending'],
  });

  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false);
  const [reportData, setReportData] = useState<{data: any[], suggestedFilename: string} | null>(null);

  useEffect(() => {
    const tab = searchParams.get('tab');
    const clientName = searchParams.get('client');
    if (tab) {
      setActiveTab(tab);
      if (tab === 'appointments' && clientName) {
        setAppointmentFilters(prev => ({
          ...prev,
          searchTerm: clientName,
          status: ['due', 'completed', 'pending', 'overdue', 'cancelled'],
          type: settings.appointmentTypes.map(t => t.name)
        }));
      }
    }
  }, [searchParams, settings.appointmentTypes]);

    const enrichedClients = useMemo((): EnrichedClient[] => {
        return clients.map(client => ({
            ...client,
            status: clientStatuses.find(s => s.id === client.clientStatusId)
        }));
    }, [clients, clientStatuses]);

    const filteredClients = useMemo(() => {
        return enrichedClients.filter(client => {
            const searchMatch =
                client.name.toLowerCase().includes(clientFilters.searchTerm.toLowerCase()) ||
                client.phone.includes(clientFilters.searchTerm);
            const statusMatch =
                clientFilters.status.length === 0 || (client.status && clientFilters.status.includes(client.status.name));
            return searchMatch && statusMatch;
        });
    }, [enrichedClients, clientFilters]);

    const enrichedAppointments = useMemo((): EnrichedAppointment[] => {
        return appointments.map(appt => ({
            ...appt,
            client: clients.find(c => c.id === appt.clientId),
            status: appointmentStatuses.find(s => s.id === appt.appointmentStatusId),
            type: settings.appointmentTypes.find(t => t.id === appt.appointmentTypeId)
        }));
    }, [appointments, clients, appointmentStatuses, settings.appointmentTypes]);


  const filteredAppointments = useMemo(() => {
      return enrichedAppointments.filter(appt => {
          const searchMatch = appt.client?.name.toLowerCase().includes(appointmentFilters.searchTerm.toLowerCase()) ?? false;
          const statusMatch = appointmentFilters.status.length === 0 || (appt.status && appointmentFilters.status.includes(appt.status.name.toLowerCase()));
          const typeMatch = appointmentFilters.type.length === 0 || (appt.type && appointmentFilters.type.includes(appt.type.name));
          
          let dateMatch = true;
          const apptDate = utcToZonedTime(appt.date);
          if (appointmentFilters.dateRange.from) {
              dateMatch = apptDate >= appointmentFilters.dateRange.from;
          }
          if (appointmentFilters.dateRange.to) {
              dateMatch = dateMatch && apptDate <= appointmentFilters.dateRange.to;
          }

          return searchMatch && statusMatch && typeMatch && dateMatch;
      });
  }, [enrichedAppointments, appointmentFilters]);
  
  const enrichedUsers = useMemo((): EnrichedUser[] => {
    return users.map(user => ({
        ...user,
        status: userStatuses.find(s => s.id === user.userStatusId)
    }))
  }, [users, userStatuses]);

  const filteredUsers = useMemo(() => {
      return enrichedUsers.filter(user => {
          const searchMatch = user.name.toLowerCase().includes(userFilters.searchTerm.toLowerCase()) || user.email.toLowerCase().includes(userFilters.searchTerm.toLowerCase());
          const roleMatch = userFilters.role.length === 0 || userFilters.role.includes(user.role);
          const statusMatch = userFilters.status.length === 0 || (user.status && userFilters.status.includes(user.status.name));
          return searchMatch && roleMatch && statusMatch;
      })
  }, [enrichedUsers, userFilters]);


  const handleClientStatusToggle = (status: string) => {
    setClientFilters(prev => {
      const newStatus = prev.status.includes(status)
        ? prev.status.filter(s => s !== status)
        : [...prev.status, status];
      return { ...prev, status: newStatus };
    });
  };

  const handleAppointmentStatusToggle = (status: string) => {
    setAppointmentFilters(prev => {
      const newStatus = prev.status.includes(status)
        ? prev.status.filter(s => s !== status)
        : [...prev.status, status];
      return { ...prev, status: newStatus };
    });
  };
  
    const handleAppointmentTypeToggle = (type: string) => {
        setAppointmentFilters(prev => {
            const newType = prev.type.includes(type)
                ? prev.type.filter(t => t !== type)
                : [...prev.type, type];
            return { ...prev, type: newType };
        });
    };

    const handleUserRoleToggle = (role: 'Admin' | 'Staff') => {
        setUserFilters(prev => {
            const newRole = prev.role.includes(role)
                ? prev.role.filter(r => r !== role)
                : [...prev.role, role];
            return { ...prev, role: newRole as ('Admin'|'Staff')[] };
        });
    };
    
    const handleUserStatusToggle = (status: 'Approved' | 'Pending') => {
        setUserFilters(prev => {
            const newStatus = prev.status.includes(status)
                ? prev.status.filter(s => s !== status)
                : [...prev.status, status];
            return { ...prev, status: newStatus as ('Approved'|'Pending')[] };
        });
    };

  const clientStatusOptions = ['Active', 'Transferred', 'Inactive'];
  const appointmentStatusOptions = ['due', 'completed', 'pending', 'overdue', 'cancelled'];
  const appointmentTypeOptions = useMemo(() => settings.appointmentTypes.map(t => t.name), [settings.appointmentTypes]);
  const userRoleOptions = ['Admin', 'Staff'];
  const userStatusOptions = ['Approved', 'Pending'];

  const openDownloadDialog = (data: any[], suggestedFilename: string) => {
    if (data.length === 0) {
      toast({
        title: "No data to download",
        description: "The current filter has no results.",
        variant: "destructive"
      });
      return;
    }
    setReportData({ data, suggestedFilename });
    setDownloadDialogOpen(true);
  };


  const downloadAsCSV = (data: any[], filename: string) => {
    if (data.length === 0) {
      toast({
        title: "No data to download",
        description: "The current filter has no results.",
        variant: "destructive"
      });
      return;
    }
    const headers = Object.keys(data[0]).filter(h => !['id', 'clientId', 'clientStatusId', 'appointmentStatusId', 'userStatusId', 'avatar', 'appointmentTypeId'].includes(h));
    
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(header => {
            let cell = row[header];
            if (header === 'status' || header === 'client' || header === 'type') {
              cell = cell?.name || '';
            } else if (header === 'date') {
              cell = format(utcToZonedTime(cell), 'yyyy-MM-dd');
            } else if (typeof cell === 'string' && cell.includes(',')) {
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
    <Tabs value={activeTab} onValueChange={setActiveTab}>
        <Card>
        <CardHeader>
            <CardTitle>Reports</CardTitle>
            <CardDescription>
                Generate detailed reports for clients, appointments, and users.
            </CardDescription>
            <TabsList className="grid w-full grid-cols-1 sm:w-auto sm:grid-cols-3">
                <TabsTrigger value="clients">Client List</TabsTrigger>
                <TabsTrigger value="appointments">Appointment Schedules</TabsTrigger>
                <TabsTrigger value="users">User List</TabsTrigger>
            </TabsList>
        </CardHeader>
        <CardContent>
            {/* Client Reports Tab */}
            <TabsContent value="clients" className="mt-4">
                <Card>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <div className="relative">
                       <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                       <Input
                          placeholder="Search clients..."
                          value={clientFilters.searchTerm}
                          onChange={e =>
                              setClientFilters(prev => ({ ...prev, searchTerm: e.target.value }))
                          }
                          className="pl-8 w-full sm:max-w-xs"
                          />
                    </div>
                    <div className="flex items-center gap-2">
                        <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="h-9 gap-1 w-full sm:w-auto">
                            <ListFilter className="h-3.5 w-3.5" />
                            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                Filter
                            </span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {clientStatusOptions.map(status => (
                            <DropdownMenuCheckboxItem
                                key={status}
                                checked={clientFilters.status.includes(status)}
                                onSelect={e => e.preventDefault()}
                                onCheckedChange={() => handleClientStatusToggle(status)}
                            >
                                {status}
                            </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                        </DropdownMenu>
                        <Button size="sm" variant="outline" className="h-9 gap-1 w-full sm:w-auto" onClick={() => openDownloadDialog(filteredClients, 'client_report')}>
                            <FileDown className="h-3.5 w-3.5" />
                            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Download</span>
                        </Button>
                    </div>
                    </div>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead className="hidden sm:table-cell">Phone</TableHead>
                        <TableHead className="hidden md:table-cell">Address</TableHead>
                        <TableHead className="hidden lg:table-cell">Gest. Age</TableHead>
                        <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredClients.map(client => (
                        <TableRow key={client.phone}>
                            <TableCell className="font-medium">{client.name}</TableCell>
                            <TableCell className="hidden sm:table-cell">{client.phone}</TableCell>
                            <TableCell className="hidden md:table-cell">{client.address}</TableCell>
                            <TableCell className="hidden lg:table-cell">{client.gestationalAge}</TableCell>
                            <TableCell>
                            <Badge variant="outline" className={getClientStatusBadgeClass(client.status?.name)}>
                                {client.status?.name}
                            </Badge>
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                    </Table>
                    </div>
                </CardContent>
                </Card>
            </TabsContent>
            
            {/* Appointment Reports Tab */}
            <TabsContent value="appointments" className="mt-4">
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between gap-2">
                           <div className="relative">
                               <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search client..."
                                    value={appointmentFilters.searchTerm}
                                    onChange={e => setAppointmentFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                                    className="pl-8 w-full sm:w-48"
                                />
                           </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant={"outline"}
                                            size="sm"
                                            className={cn(
                                            "w-full sm:w-auto justify-start text-left font-normal h-9",
                                            !appointmentFilters.dateRange.from && "text-muted-foreground"
                                            )}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {appointmentFilters.dateRange.from ? (
                                            appointmentFilters.dateRange.to ? (
                                                <>
                                                {format(appointmentFilters.dateRange.from, "LLL dd, y")} -{" "}
                                                {format(appointmentFilters.dateRange.to, "LLL dd, y")}
                                                </>
                                            ) : (
                                                format(appointmentFilters.dateRange.from, "LLL dd, y")
                                            )
                                            ) : (
                                            <span>Pick a date range</span>
                                            )}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="end">
                                    <Calendar
                                        initialFocus
                                        mode="range"
                                        defaultMonth={appointmentFilters.dateRange.from}
                                        selected={appointmentFilters.dateRange}
                                        onSelect={(range) => setAppointmentFilters(prev => ({ ...prev, dateRange: range || {} }))}
                                        numberOfMonths={2}
                                    />
                                    </PopoverContent>
                                </Popover>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline" size="sm" className="h-9 gap-1 w-full sm:w-auto">
                                        <ListFilter className="h-3.5 w-3.5" />
                                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                            Filter
                                        </span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        {appointmentStatusOptions.map(status => (
                                        <DropdownMenuCheckboxItem
                                            key={status}
                                            checked={appointmentFilters.status.includes(status)}
                                            onSelect={e => e.preventDefault()}
                                            onCheckedChange={() => handleAppointmentStatusToggle(status)}
                                        >
                                            {status.charAt(0).toUpperCase() + status.slice(1)}
                                        </DropdownMenuCheckboxItem>
                                        ))}
                                        <DropdownMenuSeparator />
                                        <DropdownMenuLabel>Filter by type</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        {appointmentTypeOptions.map(type => (
                                            <DropdownMenuCheckboxItem
                                                key={type}
                                                checked={appointmentFilters.type.includes(type)}
                                                onSelect={e => e.preventDefault()}
                                                onCheckedChange={() => handleAppointmentTypeToggle(type)}
                                            >
                                                {type}
                                            </DropdownMenuCheckboxItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                <Button size="sm" variant="outline" className="h-9 gap-1 w-full sm:w-auto" onClick={() => openDownloadDialog(filteredAppointments, 'appointment_report')}>
                                    <FileDown className="h-3.5 w-3.5" />
                                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Download</span>
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                <TableHead>Client</TableHead>
                                <TableHead className="hidden sm:table-cell">Date</TableHead>
                                <TableHead className="hidden md:table-cell">Time</TableHead>
                                <TableHead className="hidden lg:table-cell">Type</TableHead>
                                <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredAppointments.map((appt, i) => (
                                    <TableRow key={`${appt.id}-${i}`}>
                                        <TableCell className="font-medium">{appt.client?.name}</TableCell>
                                        <TableCell className="hidden sm:table-cell">{format(utcToZonedTime(appt.date), 'PPP')}</TableCell>
                                        <TableCell className="hidden md:table-cell">{appt.time}</TableCell>
                                        <TableCell className="hidden lg:table-cell">{appt.type?.name}</TableCell>
                                        <TableCell>
                                            <Badge variant={'outline'} className={cn(getStatusBadgeClass(appt.status?.name))}>
                                                {appt.status?.name}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                </Card>
            </TabsContent>

            {/* User Reports Tab */}
            <TabsContent value="users" className="mt-4">
                <Card>
                    <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search users..."
                                value={userFilters.searchTerm}
                                onChange={e => setUserFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                                className="pl-8 w-full sm:max-w-xs"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" size="sm" className="h-9 gap-1 w-full sm:w-auto">
                                    <ListFilter className="h-3.5 w-3.5" />
                                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                        Filter
                                    </span>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Filter by role</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {userRoleOptions.map(role => (
                                    <DropdownMenuCheckboxItem
                                        key={role}
                                        checked={userFilters.role.includes(role)}
                                        onSelect={e => e.preventDefault()}
                                        onCheckedChange={() => handleUserRoleToggle(role as 'Admin'|'Staff')}
                                    >
                                        {role}
                                    </DropdownMenuCheckboxItem>
                                    ))}
                                    <DropdownMenuSeparator />
                                    <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {userStatusOptions.map(status => (
                                    <DropdownMenuCheckboxItem
                                        key={status}
                                        checked={userFilters.status.includes(status)}
                                        onSelect={e => e.preventDefault()}
                                        onCheckedChange={() => handleUserStatusToggle(status as 'Approved'|'Pending')}
                                    >
                                        {status}
                                    </DropdownMenuCheckboxItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Button size="sm" variant="outline" className="h-9 gap-1 w-full sm:w-auto" onClick={() => openDownloadDialog(filteredUsers, 'user_report')}>
                                <FileDown className="h-3.5 w-3.5" />
                                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Download</span>
                            </Button>
                        </div>
                    </div>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead className="hidden sm:table-cell">Email</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="hidden md:table-cell">Joined Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredUsers.map(user => (
                                    <TableRow key={user.email}>
                                    <TableCell className="font-medium">{user.name}</TableCell>
                                    <TableCell className="hidden sm:table-cell">{user.email}</TableCell>
                                    <TableCell>
                                        <Badge variant={user.role === 'Admin' ? 'default' : 'secondary'}>{user.role}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={user.status?.name === 'Approved' ? 'outline' : 'destructive'}>{user.status?.name}</Badge>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">{user.joined}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                </Card>
            </TabsContent>
        </CardContent>
        </Card>
    </Tabs>

    {reportData && (
        <DownloadReportDialog
            open={downloadDialogOpen}
            onOpenChange={setDownloadDialogOpen}
            suggestedFilename={reportData.suggestedFilename}
            onConfirm={(filename) => {
                downloadAsCSV(reportData.data, filename);
                setDownloadDialogOpen(false);
            }}
        />
    )}
    </>
  );
}
