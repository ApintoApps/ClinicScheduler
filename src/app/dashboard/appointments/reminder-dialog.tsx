
'use client';

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { ReminderForm } from '../reminders/reminder-form';
import type { Appointment, Client, AppointmentStatus, AppointmentType } from '@/lib/data';
import { format } from 'date-fns';
import { useClientManager } from '@/hooks/use-client-manager';

type EnrichedAppointment = Appointment & {
    client: Client | undefined;
    status: AppointmentStatus | undefined;
    type: AppointmentType | undefined;
}

interface ReminderDialogProps {
    appointment: EnrichedAppointment | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ReminderDialog({ appointment, open, onOpenChange }: ReminderDialogProps) {
    if (!appointment || !appointment.client) return null;

    const appointmentDetails = `Your ${appointment.type?.name} appointment is on ${format(new Date(appointment.date), 'PPPP')} at ${appointment.time}.`;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Send SMS Reminder</DialogTitle>
                    <DialogDescription>
                        Generate and send an SMS reminder for this appointment.
                    </DialogDescription>
                </DialogHeader>
                <ReminderForm
                    selectedClient={appointment.client}
                    appointmentDetails={appointmentDetails}
                    onReminderSent={() => onOpenChange(false)}
                />
            </DialogContent>
        </Dialog>
    );
}
