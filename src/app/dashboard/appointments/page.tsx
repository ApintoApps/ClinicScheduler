
'use client';

import { PlusCircle, Search, Eye, ListFilter, FileDown, MoreHorizontal, X, MessageSquareWarning, Trash2, Calendar, CheckCircle2 } from "lucide-react"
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
  DialogTrigger,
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
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useState, useMemo, useEffect, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import { cn, getStatusBadgeClass, isSameDayInUTC, utcToZonedTime } from "@/lib/utils"
import { format } from "date-fns"
import type { Client, Appointment as AppointmentType, AppointmentStatus, AppointmentType as ApptType } from "@/lib/data";
import { useToast } from "@/hooks/use-toast"
import { ReminderDialog } from "./reminder-dialog";
import { AppointmentsList } from "./appointments-list";
import { AppointmentFilters } from "./appointment-filters";
import { RescheduleDialog } from "./reschedule-dialog";
import { ClientDetailsDialog } from "@/components/client-details-dialog";
import { useAppointmentManager } from "@/hooks/use-appointment-manager";
import { useClientManager } from "@/hooks/use-client-manager";
import type { DateRange } from "react-day-picker";
import { ScheduleAppointmentDialog } from "@/components/schedule-appointment-dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSettingsManager } from "@/hooks/use-settings-manager";

const ITEMS_PER_PAGE = 10;

type EnrichedAppointment = AppointmentType & {
    client: Client | undefined;
    status: AppointmentStatus | undefined;
    type: ApptType | undefined;
}

export default function AppointmentsPage() {
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const { appointments, updateAppointment, deleteAppointment, appointmentStatuses } = useAppointmentManager();
  const { clients, getClientById } = useClientManager();
  const { settings } = useSettingsManager();

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('Due');
  const [dateRange, setDateRange] = useState<DateRange | undefined>({ from: utcToZonedTime(new Date()), to: utcToZonedTime(new Date())});
  const [selectedAppointments, setSelectedAppointments] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  const [editingAppointment, setEditingAppointment] = useState<EnrichedAppointment | null>(null);
  const [appointmentToDelete, setAppointmentToDelete] = useState<EnrichedAppointment | null>(null);
  const [appointmentForReminder, setAppointmentForReminder] = useState<EnrichedAppointment | null>(null);
  const [selectedClientForDetails, setSelectedClientForDetails] = useState<Client | null>(null);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);
  const [clientDetailsOpen, setClientDetailsOpen] = useState(false);
  
  useEffect(() => {
    const status = searchParams.get('status');
    const dateParam = searchParams.get('date');

    if (status) {
      setStatusFilter(status);
    }
    if (dateParam) {
        const today = utcToZonedTime(dateParam);
        setDateRange({ from: today, to: today });
    }
  }, [searchParams]);

  useEffect(() => {
    setSelectedAppointments([]);
    setCurrentPage(1);
  }, [searchTerm, typeFilter, statusFilter, dateRange]);

  const handleEditOpen = useCallback((appointment: EnrichedAppointment) => {
    setEditingAppointment(appointment);
    setEditDialogOpen(true);
  }, []);

  const handleReminderOpen = useCallback((appointment: EnrichedAppointment) => {
    setAppointmentForReminder(appointment);
    setReminderDialogOpen(true);
  }, []);
  
  const handleClientDetailsOpen = useCallback((appointment: EnrichedAppointment) => {
    if (appointment.client) {
        setSelectedClientForDetails(appointment.client);
        setClientDetailsOpen(true);
    }
  }, []);

  const handleUpdateAppointment = (updatedAppt: AppointmentType) => {
    updateAppointment(editingAppointment!.id, updatedAppt);
    setEditDialogOpen(false);
    setEditingAppointment(null);
  };

  const openDeleteDialog = useCallback((appointment: EnrichedAppointment) => {
    setAppointmentToDelete(appointment);
    setDeleteConfirmOpen(true);
  }, []);

  const handleDeleteAppointment = () => {
    if (appointmentToDelete) {
        deleteAppointment(appointmentToDelete.id);
        setDeleteConfirmOpen(false);
        setAppointmentToDelete(null);
        toast({
            title: "Appointment Cancelled",
            description: `The appointment for ${appointmentToDelete.client?.name} has been cancelled.`,
            variant: "destructive",
        });
    }
  };
  
  const enrichedAppointments = useMemo(() => {
    return appointments.map(appt => ({
        ...appt,
        client: getClientById(appt.clientId),
        status: appointmentStatuses.find(s => s.id === appt.appointmentStatusId),
        type: settings.appointmentTypes.find(t => t.id === appt.appointmentTypeId)
    }));
  }, [appointments, getClientById, appointmentStatuses, settings.appointmentTypes]);

  const filteredAppointments = useMemo(() => {
    const statusId = appointmentStatuses.find(s => s.name.toLowerCase() === statusFilter.toLowerCase())?.id;
    const typeId = settings.appointmentTypes.find(t => t.name === typeFilter)?.id;

    return enrichedAppointments.filter(appointment => {
      const lowercasedSearchTerm = searchTerm.toLowerCase();
      const clientMatch = appointment.client?.name.toLowerCase().includes(lowercasedSearchTerm);
      const typeMatch = typeFilter === 'All' || appointment.appointmentTypeId === typeId;
      const statusMatch = statusFilter === 'All' || appointment.appointmentStatusId === statusId;

      let dateMatch = true;
      const appointmentDate = utcToZonedTime(appointment.date);
      if (dateRange?.from && !dateRange.to) { // Single day selected
        dateMatch = isSameDayInUTC(appointmentDate, dateRange.from);
      } else if (dateRange?.from && dateRange?.to) { // Date range selected
        const from = new Date(dateRange.from);
        from.setUTCHours(0, 0, 0, 0); // Start of the day in UTC
        const to = new Date(dateRange.to);
        to.setUTCHours(23, 59, 59, 999); // End of the day in UTC
        dateMatch = appointmentDate >= from && appointmentDate <= to;
      }
      
      return clientMatch && typeMatch && statusMatch && dateMatch;
    });
  }, [enrichedAppointments, searchTerm, typeFilter, statusFilter, dateRange, appointmentStatuses, settings.appointmentTypes]);
  
  const totalPages = Math.ceil(filteredAppointments.length / ITEMS_PER_PAGE);

  const paginatedAppointments = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredAppointments.slice(startIndex, endIndex);
  }, [filteredAppointments, currentPage]);


  const downloadAsCSV = (data: EnrichedAppointment[], filename: string) => {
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
        ...data.map(row => {
            const client = clients.find(c => c.id === row.clientId);
            return [
                `"${client?.name}"`,
                client?.phone,
                format(utcToZonedTime(row.date), 'yyyy-MM-dd'),
                row.time,
                row.type?.name,
                row.status?.name
            ].join(',');
        })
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
  
  const resetFilters = () => {
    setSearchTerm('');
    setTypeFilter('All');
    setStatusFilter('All');
    setDateRange(undefined);
    setSelectedAppointments([]);
  };

  const handleSelectAppointment = (appointmentId: string) => {
    setSelectedAppointments(prev => 
        prev.includes(appointmentId) 
        ? prev.filter(id => id !== appointmentId)
        : [...prev, appointmentId]
    );
  };

  const handleSelectAll = (checked: boolean | 'indeterminate') => {
    if (checked === true) {
        setSelectedAppointments(paginatedAppointments.map(a => a.id));
    } else {
        setSelectedAppointments([]);
    }
  };

  const handleBulkCancel = () => {
    selectedAppointments.forEach(id => deleteAppointment(id));
    toast({
        title: "Appointments Cancelled",
        description: `${selectedAppointments.length} appointments have been cancelled.`,
        variant: 'destructive'
    });
    setSelectedAppointments([]);
  };

  const handleBulkSendReminders = () => {
    // This is a placeholder. A real implementation would open a dialog
    // to confirm and send reminders for the selected appointments.
    toast({
        title: "Reminders Sent",
        description: `SMS reminders for ${selectedAppointments.length} appointments have been queued.`,
        variant: 'success'
    });
    setSelectedAppointments([]);
  };

  const handleBulkReschedule = () => {
      if (selectedAppointments.length === 1) {
          const appointmentToEdit = enrichedAppointments.find(a => a.id === selectedAppointments[0]);
          if (appointmentToEdit) {
              handleEditOpen(appointmentToEdit);
          }
      }
  };

  const handleBulkMarkAsComplete = () => {
      const completedStatus = appointmentStatuses.find(s => s.name === 'Completed');
      if (!completedStatus) return;

      selectedAppointments.forEach(id => {
          const appointment = appointments.find(a => a.id === id);
          if (appointment) {
              updateAppointment(id, { ...appointment, appointmentStatusId: completedStatus.id });
          }
      });
      toast({
          title: "Appointments Updated",
          description: `${selectedAppointments.length} appointments have been marked as complete.`,
          variant: 'success'
      });
      setSelectedAppointments([]);
  };

  const isAllOnPageSelected = selectedAppointments.length > 0 && selectedAppointments.length === paginatedAppointments.length;
  const isSomeOnPageSelected = selectedAppointments.length > 0 && selectedAppointments.length < paginatedAppointments.length;

  return (
    <>
    <Card className="flex flex-col h-full">
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search appointments..." className="pl-8 w-full sm:w-64" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
                 <AppointmentFilters 
                    typeFilter={typeFilter}
                    setTypeFilter={setTypeFilter}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                    dateRange={dateRange}
                    setDateRange={setDateRange}
                 />
                 <Button variant="outline" onClick={resetFilters} size="icon" className="h-9 w-9 sm:h-auto sm:w-auto sm:px-4 sm:py-2">
                    <X className="h-4 w-4" />
                    <span className="sr-only sm:not-sr-only sm:ml-2">Show All</span>
                 </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => downloadAsCSV(filteredAppointments, 'appointments_export')}>
                  <FileDown className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Export</span>
              </Button>
              <ScheduleAppointmentDialog>
                <Button size="sm">
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Add Appointment
                  </span>
                </Button>
              </ScheduleAppointmentDialog>
            </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6 flex-grow flex flex-col">
        {selectedAppointments.length > 0 && (
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-3 mb-4 bg-muted rounded-lg border gap-4">
                <div className="flex items-center gap-2">
                    <Checkbox
                        id="select-all"
                        checked={isAllOnPageSelected || isSomeOnPageSelected}
                        onCheckedChange={handleSelectAll}
                    />
                    <span className="font-semibold text-sm">{selectedAppointments.length} selected</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleBulkReschedule} disabled={selectedAppointments.length !== 1}>
                        <Calendar className="h-3.5 w-3.5 mr-2" />
                        Reschedule
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleBulkMarkAsComplete}>
                        <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                        Mark as Complete
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleBulkSendReminders}>
                        <MessageSquareWarning className="h-3.5 w-3.5 mr-2" />
                        Send Reminders
                    </Button>
                     <Button variant="destructive" size="sm" onClick={handleBulkCancel}>
                        <Trash2 className="h-3.5 w-3.5 mr-2" />
                        Cancel
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedAppointments([])}>
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        )}
        <ScrollArea className="flex-grow h-0 min-h-[400px]">
          <AppointmentsList
              appointments={paginatedAppointments}
              selectedAppointments={selectedAppointments}
              onSelectAppointment={handleSelectAppointment}
              onEdit={handleEditOpen}
              onDelete={openDeleteDialog}
              onSendReminder={handleReminderOpen}
              onViewClient={handleClientDetailsOpen}
          />
        </ScrollArea>
      </CardContent>
      <CardFooter className="flex items-center justify-between border-t pt-4">
        <div className="text-sm text-muted-foreground">
          {selectedAppointments.length} of {filteredAppointments.length} appointment(s) selected.
        </div>
        <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
            </span>
            <Button 
                variant="outline" 
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
            >
                Previous
            </Button>
            <Button 
                variant="outline" 
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
            >
                Next
            </Button>
        </div>
      </CardFooter>
    </Card>

    <RescheduleDialog
        appointment={editingAppointment}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onUpdateAppointment={handleUpdateAppointment}
    />
    
    <ClientDetailsDialog
        client={selectedClientForDetails}
        open={clientDetailsOpen}
        onOpenChange={setClientDetailsOpen}
    />

    <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you sure you want to cancel this appointment?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently remove the appointment for <strong>{appointmentToDelete?.client?.name}</strong> on {appointmentToDelete && format(utcToZonedTime(appointmentToDelete.date), 'PPP')} at {appointmentToDelete?.time}.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setDeleteConfirmOpen(false)}>Back</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteAppointment}>Cancel Appointment</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>

    <ReminderDialog
        appointment={appointmentForReminder}
        open={reminderDialogOpen}
        onOpenChange={setReminderDialogOpen}
    />
    </>
  )
}
