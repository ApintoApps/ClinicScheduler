
'use client';

import React from 'react';
import { Clock, MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn, getStatusBadgeClass, utcToZonedTime } from '@/lib/utils';
import type { Appointment, Client, AppointmentStatus, AppointmentType } from '@/lib/data';
import { Checkbox } from '@/components/ui/checkbox';
import { format } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';
import { useClientManager } from '@/hooks/use-client-manager';
import { useAppointmentManager } from '@/hooks/use-appointment-manager';

type EnrichedAppointment = Appointment & {
    client: Client | undefined;
    status: AppointmentStatus | undefined;
    type: AppointmentType | undefined;
}

interface AppointmentsListProps {
  appointments: EnrichedAppointment[];
  selectedAppointments: string[];
  onSelectAppointment: (id: string) => void;
  onEdit: (appointment: EnrichedAppointment) => void;
  onDelete: (appointment: EnrichedAppointment) => void;
  onSendReminder: (appointment: EnrichedAppointment) => void;
  onViewClient: (appointment: EnrichedAppointment) => void;
}

const groupAppointmentsByDateAndTime = (appointments: EnrichedAppointment[]) => {
  return appointments.reduce((acc, appointment) => {
    // Group by UTC date to prevent timezone mismatches
    const date = formatInTimeZone(utcToZonedTime(appointment.date), 'UTC', 'yyyy-MM-dd');
    const time = appointment.time;

    if (!acc[date]) {
      acc[date] = {};
    }
    if (!acc[date][time]) {
      acc[date][time] = [];
    }
    acc[date][time].push(appointment);
    return acc;
  }, {} as Record<string, Record<string, EnrichedAppointment[]>>);
};

export const AppointmentsList = React.memo(({
  appointments,
  selectedAppointments,
  onSelectAppointment,
  onEdit,
  onDelete,
  onSendReminder,
  onViewClient
}: AppointmentsListProps) => {
  const groupedAppointments = React.useMemo(() => groupAppointmentsByDateAndTime(appointments), [appointments]);
  const isSelected = (appointmentId: string) => selectedAppointments.includes(appointmentId);
  
  const formatDateWithOrdinal = (dateString: string) => {
    // Expects a 'yyyy-MM-dd' string and treats it as UTC
    const date = utcToZonedTime(dateString);
    const day = format(date, 'do');
    // Format in UTC to ensure consistency between server and client
    return formatInTimeZone(date, 'UTC', `E, '${day}' MMMM, yyyy`);
  };

  if (appointments.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-muted-foreground">No appointments found for the selected criteria.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedAppointments).map(([date, times]) => (
        <div key={date}>
            <h2 className="text-lg font-semibold text-primary mb-4 pb-2 border-b">
                {formatDateWithOrdinal(date)}
            </h2>
            {Object.entries(times).map(([time, appointmentsInGroup]) => (
                 <div key={time} className="mb-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span className="font-semibold">{time}</span>
                        </div>
                        <Badge variant="outline">{appointmentsInGroup.length} appointments</Badge>
                    </div>
                    <div className="space-y-3">
                        {appointmentsInGroup.map((appointment) => (
                        <Card 
                            key={appointment.id} 
                            className={cn(
                            "bg-card hover:bg-muted transition-colors rounded-lg",
                            isSelected(appointment.id) && "bg-blue-50 border-primary"
                            )}
                        >
                            <CardContent className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Checkbox
                                id={`select-${appointment.id}`}
                                checked={isSelected(appointment.id)}
                                onCheckedChange={() => onSelectAppointment(appointment.id)}
                                aria-label={`Select appointment for ${appointment.client?.name}`}
                                />
                                <div className="w-40">
                                <p className="font-bold text-card-foreground truncate">{appointment.client?.name}</p>
                                <p className="text-sm text-muted-foreground">{appointment.client?.phone}</p>
                                </div>
                                <Badge variant="secondary">{appointment.type?.name}</Badge>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge variant="outline" className={cn(getStatusBadgeClass(appointment.status?.name))}>
                                {appointment.status?.name}
                                </Badge>
                                <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                    <MoreHorizontal className="h-4 w-4" />
                                    <span className="sr-only">More actions</span>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuItem onSelect={() => onEdit(appointment)}>Reschedule</DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => onViewClient(appointment)}>Client Details</DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => onSendReminder(appointment)}>Send Reminder</DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => onDelete(appointment)} destructive>Cancel Appointment</DropdownMenuItem>
                                </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                            </CardContent>
                        </Card>
                        ))}
                    </div>
                 </div>
            ))}
        </div>
      ))}
    </div>
  );
});

AppointmentsList.displayName = 'AppointmentsList';
