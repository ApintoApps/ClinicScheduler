
'use client';

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { ReminderForm } from '../reminders/reminder-form';
import type { Appointment } from '@/lib/data';
import { format } from 'date-fns';
import { useClientManager } from '@/hooks/use-client-manager';

interface ReminderDialogProps {
    appointment: Appointment | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ReminderDialog({ appointment, open, onOpenChange }: ReminderDialogProps) {
    const { getClientByPhone } = useClientManager();
    
    if (!appointment) return null;

    const client = getClientByPhone(appointment.phone);
    const appointmentDetails = `Your ${appointment.type} appointment is on ${format(new Date(appointment.date), 'PPPP')} at ${appointment.time}.`;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Send SMS Reminder</DialogTitle>
                    <DialogDescription>
                        Generate and send an SMS reminder for this appointment.
                    </DialogDescription>
                </DialogHeader>
                {client && (
                    <ReminderForm
                        selectedClient={client}
                        appointmentDetails={appointmentDetails}
                        onReminderSent={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

    