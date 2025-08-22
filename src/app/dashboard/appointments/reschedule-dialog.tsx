
'use client';

import { useState, useEffect, useMemo } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Clock, Search, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isSameDay } from 'date-fns';
import type { Appointment, Client } from '@/lib/data';
import { CardContent } from '@/components/ui/card';
import { useAppointmentManager } from '@/hooks/use-appointment-manager';
import { useSettingsManager } from '@/hooks/use-settings-manager';

interface RescheduleDialogProps {
    appointment: Appointment | null;
    clients: Client[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUpdateAppointment: (appointment: Appointment) => void;
}


export function RescheduleDialog({ appointment, clients, open, onOpenChange, onUpdateAppointment }: RescheduleDialogProps) {
    const { appointments } = useAppointmentManager();
    const { settings } = useSettingsManager();
    const [selectedClientName, setSelectedClientName] = useState<string | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [date, setDate] = useState<Date | undefined>(undefined);
    const [appointmentType, setAppointmentType] = useState<string | null>(null);

    const allTimeSlots = useMemo(() => {
        return Object.entries(settings.availableTimeSlots)
            .filter(([, available]) => available)
            .map(([slot]) => slot);
    }, [settings.availableTimeSlots]);

    useEffect(() => {
        if (appointment) {
            setSelectedClientName(appointment.client);
            setSelectedTime(appointment.time);
            setAppointmentType(appointment.type);
            setDate(new Date(appointment.date));
        }
    }, [appointment]);
    
    useEffect(() => {
      // Reset selected time if the available slots change and the current selection is no longer valid
      if (appointment && selectedTime && !allTimeSlots.includes(selectedTime) && selectedTime !== appointment.time) {
        setSelectedTime(null);
      }
    }, [allTimeSlots, selectedTime, appointment]);


    const availableTimeSlots = useMemo(() => {
        if (!date) return [];
        
        const appointmentsOnDate = appointments.filter(appt => 
            isSameDay(new Date(appt.date), date) && appt.id !== appointment?.id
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
    
    if (!appointment) return null;

    const handleSaveChanges = () => {
        if (selectedClientName && selectedTime && appointmentType && date) {
            const clientData = clients.find(c => c.name === selectedClientName);
            onUpdateAppointment({
                ...appointment,
                client: selectedClientName,
                phone: clientData?.phone || appointment.phone,
                time: selectedTime,
                type: appointmentType,
                date: date.toISOString(),
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl bg-white rounded-lg p-0">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle>Reschedule Appointment</DialogTitle>
                </DialogHeader>
                <CardContent className="grid md:grid-cols-2 gap-6 p-6">
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-primary" />
                            <h3 className="text-lg font-semibold">Select Client</h3>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search client..." className="pl-8" defaultValue={appointment.client} />
                        </div>
                        <ScrollArea className="h-96 flex-grow rounded-md border">
                            <div className="p-2">
                                {clients.map((client, index) => (
                                    <div key={client.phone}>
                                        <div
                                            className={cn("p-3 rounded-md cursor-pointer hover:bg-muted", selectedClientName === client.name && "bg-muted border border-primary")}
                                            onClick={() => setSelectedClientName(client.name)}
                                        >
                                            <p className="font-semibold">{client.name}</p>
                                            <p className="text-sm text-muted-foreground">{client.phone}</p>
                                            <p className="text-sm text-muted-foreground">{client.address}</p>
                                        </div>
                                        {index < clients.length - 1 && <Separator />}
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    </div>

                    <div className="space-y-4 flex flex-col">
                        <div className="flex items-center gap-2">
                            <Clock className="h-5 w-5 text-primary" />
                            <h3 className="text-lg font-semibold">Appointment Details</h3>
                        </div>
                        <div className="grid gap-4 flex-grow">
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
                                    <PopoverContent className="w-auto p-0 bg-white" align="start">
                                        <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} />
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <div className="space-y-2">
                                <Label>Appointment Type</Label>
                                <Select onValueChange={setAppointmentType} value={appointmentType || ''}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select appointment type" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white">
                                        <SelectItem value="Review">Review</SelectItem>
                                        <SelectItem value="Immunization">Immunization</SelectItem>
                                        <SelectItem value="Scan">Scan</SelectItem>
                                        <SelectItem value="Check-up">Check-up</SelectItem>
                                        <SelectItem value="routine">Routine Check-up</SelectItem>
                                        <SelectItem value="ultrasound">Ultrasound</SelectItem>
                                        <SelectItem value="consultation">Consultation</SelectItem>
                                        <SelectItem value="lab-tests">Lab Tests</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2 flex flex-col flex-grow">
                                <Label>Available Time Slots</Label>
                                <ScrollArea className="flex-grow">
                                    <div className="flex flex-col gap-2 pr-4">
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
                                                <span className="font-semibold">{slot.time}</span>
                                                {slot.available > 0 || slot.time === appointment.time ? (
                                                    <span className="text-sm text-green-600 font-semibold">{slot.available} slots available</span>
                                                ) : (
                                                    <span className="text-sm text-red-500 font-semibold">Full</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </ScrollArea>
                            </div>
                        </div>
                    </div>
                </CardContent>
                <DialogFooter className="p-6 pt-0">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSaveChanges}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
