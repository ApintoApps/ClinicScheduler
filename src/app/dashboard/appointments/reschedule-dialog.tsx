
'use client';

import { useState, useEffect, useMemo } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, Calendar as CalendarIcon, User } from 'lucide-react';
import { cn, isSameDayInUTC, utcToZonedTime } from '@/lib/utils';
import { format } from 'date-fns';
import type { Appointment, Client, AppointmentStatus, AppointmentType } from '@/lib/data';
import { useAppointmentManager } from '@/hooks/use-appointment-manager';
import { useSettingsManager } from '@/hooks/use-settings-manager';

type EnrichedAppointment = Appointment & {
    client: Client | undefined;
    status: AppointmentStatus | undefined;
    type: AppointmentType | undefined;
}

interface RescheduleDialogProps {
    appointment: EnrichedAppointment | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUpdateAppointment: (appointment: Appointment) => void;
}


export function RescheduleDialog({ appointment, open, onOpenChange, onUpdateAppointment }: RescheduleDialogProps) {
    const { appointments } = useAppointmentManager();
    const { settings } = useSettingsManager();
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [date, setDate] = useState<Date | undefined>(undefined);
    const [appointmentTypeId, setAppointmentTypeId] = useState<string | null>(null);

    const allTimeSlots = useMemo(() => {
        return Object.entries(settings.availableTimeSlots)
            .filter(([, available]) => available)
            .map(([slot]) => slot);
    }, [settings.availableTimeSlots]);

    useEffect(() => {
        if (appointment && open) {
            setSelectedTime(appointment.time);
            setAppointmentTypeId(appointment.appointmentTypeId);
            // Parse the date as UTC to avoid timezone shift
            setDate(utcToZonedTime(appointment.date));
        }
    }, [appointment, open]);
    
    useEffect(() => {
        // Reset selected time if the date changes
        if(appointment && date && !isSameDayInUTC(utcToZonedTime(appointment.date), date)) {
            setSelectedTime(null);
        }
    }, [date, appointment]);

    useEffect(() => {
      // Reset selected time if the available slots change and the current selection is no longer valid
      if (appointment && selectedTime && !allTimeSlots.includes(selectedTime) && selectedTime !== appointment.time) {
        setSelectedTime(null);
      }
    }, [allTimeSlots, selectedTime, appointment]);


    const availableTimeSlots = useMemo(() => {
        if (!date) return [];
        
        const appointmentsOnDate = appointments.filter(appt => 
            isSameDayInUTC(utcToZonedTime(appt.date), date) && appt.id !== appointment?.id
        );

        const appointmentsByTime = appointmentsOnDate.reduce((acc, appt) => {
            acc[appt.time] = (acc[appt.time] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return allTimeSlots.map(slot => {
            const booked = appointmentsByTime[slot] || 0;
            return {
                time: slot,
                available: settings.schedulingLimits.hourly - booked,
                capacity: settings.schedulingLimits.hourly
            };
        });

    }, [date, appointments, appointment, allTimeSlots, settings.schedulingLimits.hourly]);
    
    if (!appointment || !appointment.client) return null;

    const handleSaveChanges = () => {
        if (selectedTime && appointmentTypeId && date) {
            onUpdateAppointment({
                id: appointment.id,
                clientId: appointment.clientId,
                appointmentStatusId: appointment.appointmentStatusId,
                time: selectedTime,
                appointmentTypeId: appointmentTypeId,
                date: date.toISOString(),
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg p-0 flex flex-col max-h-[90vh]">
                <DialogHeader className="p-6 pb-4 border-b">
                    <DialogTitle>Reschedule Appointment</DialogTitle>
                    <DialogDescription>
                        Update the date, time, or type for this appointment.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                    <div className="flex items-center gap-4 p-4 bg-background rounded-lg border">
                        <div className="p-3 bg-muted rounded-full border">
                            <User className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <p className="font-bold text-lg">{appointment.client.name}</p>
                            <p className="text-sm text-muted-foreground">{appointment.client.phone}</p>
                        </div>
                    </div>
                    
                    <Card>
                      <CardContent className="p-4 space-y-4">
                        <div className="space-y-2">
                            <Label>Date</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar mode="single" selected={date} onSelect={(d) => { if (d) { setDate(d); } }} />
                                </PopoverContent>
                            </Popover>
                        </div>
                        <div className="space-y-2">
                            <Label>Appointment Type</Label>
                            <Select onValueChange={setAppointmentTypeId} value={appointmentTypeId || ''}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select appointment type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {settings.appointmentTypes.map(type => (
                                        <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Available Time Slots</Label>
                            <ScrollArea className="h-48 border rounded-md">
                                <div className="p-2 space-y-2">
                                    {availableTimeSlots.map((slot) => (
                                        <div
                                            key={slot.time}
                                            className={cn(
                                                "rounded-md border p-3 cursor-pointer flex justify-between items-center",
                                                selectedTime === slot.time && "border-primary ring-2 ring-primary",
                                                slot.available <= 0 && slot.time !== appointment.time ? "opacity-50 cursor-not-allowed bg-muted" : "hover:bg-muted"
                                            )}
                                            onClick={() => (slot.available > 0 || slot.time === appointment.time) && setSelectedTime(slot.time)}
                                        >
                                            <div className='flex items-center gap-2'>
                                                <Clock className="h-4 w-4 text-muted-foreground" />
                                                <span className="font-semibold">{slot.time}</span>
                                            </div>
                                            {slot.available > 0 || slot.time === appointment.time ? (
                                                <span className="text-sm text-green-600 font-semibold">{slot.available} slots left</span>
                                            ) : (
                                                <span className="text-sm text-red-500 font-semibold">Full</span>
                                            )}
                                        </div>
                                    ))}
                                    {availableTimeSlots.length === 0 && (
                                        <div className="text-center text-muted-foreground p-4">
                                            No available slots for this day.
                                        </div>
                                    )}
                                </div>
                            </ScrollArea>
                        </div>
                       </CardContent>
                    </Card>
                </div>
                <DialogFooter className="p-6 pt-4 border-t flex-col sm:flex-row sm:justify-end gap-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">Cancel</Button>
                    <Button onClick={handleSaveChanges} disabled={!selectedTime || !date || !appointmentTypeId} className="w-full sm:w-auto">Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
