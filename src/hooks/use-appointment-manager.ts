
'use client';

import { useCallback, useEffect } from 'react';
import { useLocalStorageManager } from './use-local-storage-manager';
import { appointmentsData, type Appointment, appointmentStatusData, type AppointmentStatus } from '@/lib/data';
import { useToast } from './use-toast';
import { utcToZonedTime, isSameDayInUTC } from '@/lib/utils';
import { isFuture, isPast } from 'date-fns';
import { useClientManager } from './use-client-manager';

export function useAppointmentManager() {
    const { toast } = useToast();
    const { getClientById } = useClientManager();
    const { 
        data: appointments,
        setData: setAppointments,
        addItem: addAppointmentDirectly, 
        updateItem: updateAppointmentDirectly,
        deleteItem: deleteAppointmentDirectly,
    } = useLocalStorageManager<Appointment>('allAppointments', appointmentsData);

    const { data: appointmentStatuses } = useLocalStorageManager<AppointmentStatus>('appointmentStatuses', appointmentStatusData);

    const updateStatuses = useCallback(() => {
        const today = utcToZonedTime(new Date());
        
        const completedStatus = appointmentStatuses.find(s => s.name === 'Completed');
        const cancelledStatus = appointmentStatuses.find(s => s.name === 'Cancelled');
        const overdueStatus = appointmentStatuses.find(s => s.name === 'Overdue');
        const dueStatus = appointmentStatuses.find(s => s.name === 'Due');
        const pendingStatus = appointmentStatuses.find(s => s.name === 'Pending');
        
        const updatedAppointments = appointments.map(appointment => {
            const currentStatusId = appointment.appointmentStatusId;
            const a = { ...appointment };

            // Only update statuses that are not manually set to a final state
            if (currentStatusId !== completedStatus?.id && currentStatusId !== cancelledStatus?.id) {
                const appointmentDate = utcToZonedTime(appointment.date);
                if (isPast(appointmentDate) && !isSameDayInUTC(appointmentDate, today)) {
                    a.appointmentStatusId = overdueStatus?.id || currentStatusId;
                } else if (isSameDayInUTC(appointmentDate, today)) {
                    a.appointmentStatusId = dueStatus?.id || currentStatusId;
                } else if (isFuture(appointmentDate)) {
                    a.appointmentStatusId = pendingStatus?.id || currentStatusId;
                }
            }
            return a;
        });
        
        setAppointments(prev => {
            if (JSON.stringify(prev) !== JSON.stringify(updatedAppointments)) {
                return updatedAppointments;
            }
            return prev;
        });
    }, [appointments, setAppointments, appointmentStatuses]);

    useEffect(() => {
        // Run once on initial load
        updateStatuses();
        
        // And then run every 30 seconds to keep statuses fresh
        const intervalId = setInterval(updateStatuses, 30000); 

        return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Run only once on initial mount to set up interval

    const addAppointment = useCallback((newAppointment: Omit<Appointment, 'id' | 'appointmentStatusId'>) => {
        const pendingStatus = appointmentStatuses.find(s => s.name === 'Pending');
        if (!pendingStatus) {
            toast({ title: 'Error', description: "Could not find 'Pending' status.", variant: 'destructive'});
            return;
        }

        const appointmentToAdd: Appointment = {
            ...newAppointment,
            id: `appt-${Date.now()}`,
            appointmentStatusId: pendingStatus.id
        }
        addAppointmentDirectly(appointmentToAdd);
    }, [addAppointmentDirectly, appointmentStatuses, toast]);
    
    const updateAppointment = useCallback((appointmentId: string, updatedAppointmentData: Partial<Omit<Appointment, 'id' | 'clientId'>>) => {
        const appointmentToUpdate = appointments.find(a => a.id === appointmentId);
        if (!appointmentToUpdate) return;
        
        let finalUpdatedData = { ...appointmentToUpdate, ...updatedAppointmentData };

        // If the date was changed, automatically update the status
        if (updatedAppointmentData.date && updatedAppointmentData.date !== appointmentToUpdate.date) {
            const today = utcToZonedTime(new Date());
            const newAppointmentDate = utcToZonedTime(finalUpdatedData.date);

            const overdueStatus = appointmentStatuses.find(s => s.name === 'Overdue');
            const dueStatus = appointmentStatuses.find(s => s.name === 'Due');
            const pendingStatus = appointmentStatuses.find(s => s.name === 'Pending');

            if (isPast(newAppointmentDate) && !isSameDayInUTC(newAppointmentDate, today)) {
                finalUpdatedData.appointmentStatusId = overdueStatus?.id || finalUpdatedData.appointmentStatusId;
            } else if (isSameDayInUTC(newAppointmentDate, today)) {
                finalUpdatedData.appointmentStatusId = dueStatus?.id || finalUpdatedData.appointmentStatusId;
            } else if (isFuture(newAppointmentDate)) {
                finalUpdatedData.appointmentStatusId = pendingStatus?.id || finalUpdatedData.appointmentStatusId;
            }
        }

        updateAppointmentDirectly((appointment) => appointment.id === appointmentId, finalUpdatedData);
        const client = getClientById(finalUpdatedData.clientId);

        toast({
            title: "Appointment Updated",
            description: `The appointment for ${client?.name} has been rescheduled.`,
            variant: "success",
        });
    }, [appointments, updateAppointmentDirectly, toast, appointmentStatuses, getClientById]);

    const deleteAppointment = useCallback((appointmentId: string) => {
        deleteAppointmentDirectly((appointment) => appointment.id === appointmentId);
        // Toast is handled in the component
    }, [deleteAppointmentDirectly]);

    return {
        appointments,
        appointmentStatuses,
        setAppointments,
        addAppointment,
        updateAppointment,
        deleteAppointment,
    };
}
