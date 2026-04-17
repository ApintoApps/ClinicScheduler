'use client';

import { useCallback, useState, useEffect } from 'react';
import { useToast } from './use-toast';
import { getAppointments, addAppointment as addApptAction, updateAppointment as updateApptAction, deleteAppointment as deleteApptAction, getAppointmentStatuses } from '@/lib/actions';

export function useAppointmentManager() {
    const { toast } = useToast();
    const [appointments, setAppointments] = useState<any[]>([]);
    const [appointmentStatuses, setAppointmentStatuses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const refresh = useCallback(async () => {
        setIsLoading(true);
        try {
            const [a, s] = await Promise.all([getAppointments(), getAppointmentStatuses()]);
            setAppointments(a);
            setAppointmentStatuses(s);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const addAppointment = useCallback(async (newAppointment: any) => {
        const pendingStatus = appointmentStatuses.find(s => s.name === 'Pending');
        const appointmentToAdd = {
            ...newAppointment,
            id: `appt-${Date.now()}`,
            appointmentStatusId: pendingStatus?.id || 'status-1'
        }
        await addApptAction(appointmentToAdd);
        toast({ title: 'Appointment Booked', variant: 'success'});
        refresh();
    }, [appointmentStatuses, toast, refresh]);
    
    const updateAppointment = useCallback(async (appointmentId: string, updatedAppointmentData: any) => {
        await updateApptAction(appointmentId, updatedAppointmentData);
        toast({ title: "Appointment Updated", variant: "success" });
        refresh();
    }, [toast, refresh]);

    const deleteAppointment = useCallback(async (appointmentId: string) => {
        await deleteApptAction(appointmentId);
        refresh();
    }, [refresh]);

    return {
        appointments,
        appointmentStatuses,
        addAppointment,
        updateAppointment,
        deleteAppointment,
        isLoading,
        refresh
    };
}
