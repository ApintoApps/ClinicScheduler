
'use client';

import { useCallback, useEffect } from 'react';
import { useLocalStorageManager } from './use-local-storage-manager';
import { appointmentsData, type Appointment } from '@/lib/data';
import { useToast } from './use-toast';
import { utcToZonedTime, isSameDayInUTC } from '@/lib/utils';

export function useAppointmentManager() {
    const { toast } = useToast();
    const { 
        data: appointments,
        setData: setAppointments,
        addItem: addAppointmentDirectly, 
        updateItem: updateAppointmentDirectly,
        deleteItem: deleteAppointmentDirectly,
    } = useLocalStorageManager<Appointment>('allAppointments', appointmentsData);

    useEffect(() => {
        const updateStatuses = () => {
            const today = utcToZonedTime(new Date());
            
            const updatedAppointments = appointments.map(appointment => {
                const appointmentDate = utcToZonedTime(appointment.date);
                const a = { ...appointment };

                if (a.status === 'pending' || a.status === 'due') {
                    if (appointmentDate < today && !isSameDayInUTC(appointmentDate, today)) {
                        a.status = 'overdue';
                    } else if (isSameDayInUTC(appointmentDate, today)) {
                        a.status = 'due';
                    }
                }
                return a;
            });
            // Using a functional update to avoid stale state issues if multiple updates are batched
            setAppointments(prev => {
                // A simple check to avoid unnecessary re-renders if nothing changed
                if (JSON.stringify(prev) !== JSON.stringify(updatedAppointments)) {
                    return updatedAppointments;
                }
                return prev;
            });
        };

        updateStatuses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Run only once on initial load

    const addAppointment = useCallback((newAppointment: Appointment) => {
        addAppointmentDirectly(newAppointment);
        // Toast is handled in the component for more specific messaging
    }, [addAppointmentDirectly]);
    
    const updateAppointment = useCallback((appointmentId: string, updatedAppointmentData: Partial<Appointment>) => {
        const appointmentToUpdate = appointments.find(a => a.id === appointmentId);
        if (!appointmentToUpdate) return;
        
        const finalUpdatedData = { ...appointmentToUpdate, ...updatedAppointmentData };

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
