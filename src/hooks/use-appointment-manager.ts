
'use client';

import { useCallback, useEffect } from 'react';
import { useLocalStorageManager } from './use-local-storage-manager';
import { appointmentsData, type Appointment } from '@/lib/data';
import { useToast } from './use-toast';
import { utcToZonedTime, isSameDayInUTC } from '@/lib/utils';
import { isFuture, isPast } from 'date-fns';

export function useAppointmentManager() {
    const { toast } = useToast();
    const { 
        data: appointments,
        setData: setAppointments,
        addItem: addAppointmentDirectly, 
        updateItem: updateAppointmentDirectly,
        deleteItem: deleteAppointmentDirectly,
    } = useLocalStorageManager<Appointment>('allAppointments', appointmentsData);

    const updateStatuses = useCallback(() => {
        const today = utcToZonedTime(new Date());
        
        const updatedAppointments = appointments.map(appointment => {
            const appointmentDate = utcToZonedTime(appointment.date);
            const a = { ...appointment };

            // Only update statuses that are not manually set to a final state
            if (a.status !== 'completed' && a.status !== 'cancelled') {
                if (isPast(appointmentDate) && !isSameDayInUTC(appointmentDate, today)) {
                    a.status = 'overdue';
                } else if (isSameDayInUTC(appointmentDate, today)) {
                    a.status = 'due';
                } else if (isFuture(appointmentDate)) {
                    a.status = 'pending';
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
    }, [appointments, setAppointments]);

    useEffect(() => {
        // Run once on initial load
        updateStatuses();
        
        // And then run every 30 seconds to keep statuses fresh
        const intervalId = setInterval(updateStatuses, 30000); 

        return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Run only once on initial mount to set up interval

    const addAppointment = useCallback((newAppointment: Appointment) => {
        addAppointmentDirectly(newAppointment);
        // Toast is handled in the component for more specific messaging
    }, [addAppointmentDirectly]);
    
    const updateAppointment = useCallback((appointmentId: string, updatedAppointmentData: Partial<Appointment>) => {
        const appointmentToUpdate = appointments.find(a => a.id === appointmentId);
        if (!appointmentToUpdate) return;
        
        let finalUpdatedData = { ...appointmentToUpdate, ...updatedAppointmentData };

        // If the date was changed, automatically update the status
        if (updatedAppointmentData.date && updatedAppointmentData.date !== appointmentToUpdate.date) {
            const today = utcToZonedTime(new Date());
            const newAppointmentDate = utcToZonedTime(finalUpdatedData.date);

            if (isPast(newAppointmentDate) && !isSameDayInUTC(newAppointmentDate, today)) {
                finalUpdatedData.status = 'overdue';
            } else if (isSameDayInUTC(newAppointmentDate, today)) {
                finalUpdatedData.status = 'due';
            } else if (isFuture(newAppointmentDate)) {
                finalUpdatedData.status = 'pending';
            }
        }


        updateAppointmentDirectly((appointment) => appointment.id === appointmentId, finalUpdatedData);
        toast({
            title: "Appointment Updated",
            description: `The appointment for ${finalUpdatedData.client} has been rescheduled.`,
            variant: "success",
        });
    }, [appointments, updateAppointmentDirectly, toast]);

    const deleteAppointment = useCallback((appointmentId: string) => {
        deleteAppointmentDirectly((appointment) => appointment.id === appointmentId);
        // Toast is handled in the component
    }, [deleteAppointmentDirectly]);

    return {
        appointments,
        setAppointments,
        addAppointment,
        updateAppointment,
        deleteAppointment,
    };
}
