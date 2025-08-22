
'use client';

import { useCallback } from 'react';
import { useLocalStorageManager } from './use-local-storage-manager';
import { appointmentsData, type Appointment } from '@/lib/data';
import { useToast } from './use-toast';

export function useAppointmentManager() {
    const { toast } = useToast();
    const { 
        data: appointments,
        setData: setAppointments,
        addItem: addAppointmentDirectly, 
        updateItem: updateAppointmentDirectly,
        deleteItem: deleteAppointmentDirectly,
    } = useLocalStorageManager<Appointment>('allAppointments', appointmentsData);

    const addAppointment = useCallback((newAppointment: Appointment) => {
        addAppointmentDirectly(newAppointment);
        // Toast is handled in the component for more specific messaging
    }, [addAppointmentDirectly]);
    
    const updateAppointment = useCallback((appointmentId: string, updatedAppointmentData: Partial<Appointment>) => {
        updateAppointmentDirectly((appointment) => appointment.id === appointmentId, updatedAppointmentData);
        toast({
            title: "Appointment Updated",
            description: `The appointment for ${updatedAppointmentData.client} has been rescheduled.`,
            variant: "success",
        });
    }, [updateAppointmentDirectly, toast]);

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

    