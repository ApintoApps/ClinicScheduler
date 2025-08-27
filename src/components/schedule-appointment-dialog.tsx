
'use client';

import { useState, useMemo, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogTrigger,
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
import { cn, isSameDayInUTC, utcToZonedTime } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useClientManager } from '@/hooks/use-client-manager';
import { useAppointmentManager } from '@/hooks/use-appointment-manager';
import type { Client } from '@/lib/data';
import { Card, CardContent } from '@/components/ui/card';
import { AddClientDialog } from '@/app/dashboard/clients/add-client-dialog';
import { useSettingsManager } from '@/hooks/use-settings-manager';

export function ScheduleAppointmentDialog({ children }: { children: React.ReactNode }) {
    const { toast } = useToast();
    const { clients, addClient } = useClientManager();
    const { appointments, addAppointment, appointmentStatuses } = useAppointmentManager();
    const { settings } = useSettingsManager();
    
    const [open, setOpen] = useState(false);
    const [addClientDialogOpen, setAddClientDialogOpen] = useState(false);

    const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [appointmentTypeId, setAppointmentTypeId] = useState<string | null>(null);
    const [date, setDate] = useState<Date>(new Date());
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (settings.appointmentTypes && settings.appointmentTypes.length > 0) {
            setAppointmentTypeId(settings.appointmentTypes[0].id);
        }
    }, [settings.appointmentTypes]);

    const filteredClients = useMemo(() => {
        const pendingStatusId = appointmentStatuses.find(s => s.name === 'Pending')?.id;
        const dueStatusId = appointmentStatuses.find(s => s.name === 'Due')?.id;

        const clientsWithActiveAppointments = new Set(
            appointments
                .filter(appt => [dueStatusId, pendingStatusId].includes(appt.appointmentStatusId))
                .map(appt => appt.clientId)
        );

        return clients
            .filter(client => !clientsWithActiveAppointments.has(client.id))
            .filter(client => client.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [clients, appointments, searchTerm, appointmentStatuses]);

    const allTimeSlots = useMemo(() => {
        return Object.entries(settings.availableTimeSlots)
            .filter(([, available]) => available)
            .map(([slot]) => slot);
    }, [settings.availableTimeSlots]);

    const availableTimeSlots = useMemo(() => {
        if (!date) return [];
        const appointmentsOnDate = appointments.filter(appt => isSameDayInUTC(utcToZonedTime(appt.date), date));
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

    }, [date, appointments, allTimeSlots, settings.schedulingLimits.hourly]);

    const handleClientAdded = (newClient: Omit<Client, 'id' | 'avatar' | 'lastUpdatedGestAgeAt' | 'clientStatusId'>) => {
        const addedClient = addClient(newClient); // Assumes addClient returns the new client with an ID
        if(addedClient) {
            setSelectedClientId(addedClient.id);
        }
        setAddClientDialogOpen(false);
        setOpen(true); // Re-open the schedule appointment dialog
    };
    
    const handleBookAppointment = () => {
        const clientData = clients.find(c => c.id === selectedClientId);
        const apptType = settings.appointmentTypes.find(t => t.id === appointmentTypeId);

        if (clientData && selectedTime && appointmentTypeId && date && apptType) {
                addAppointment({
                    clientId: clientData.id,
                    time: selectedTime,
                    appointmentTypeId: appointmentTypeId,
                    date: date.toISOString(),
                });
                
                toast({
                    title: "Appointment Booked!",
                    description: `${clientData.name}'s ${apptType.name} is scheduled for ${selectedTime} on ${format(date, "PPP")}.`,
                    variant: 'success',
                });

                setSelectedClientId(null);
                setSelectedTime(null);
                setAppointmentTypeId(settings.appointmentTypes?.[0]?.id || null);
                setDate(new Date());
                setOpen(false);
        } else {
            toast({
                title: "Incomplete Information",
                description: "Please select a client, date, time, and appointment type.",
                variant: "destructive",
            });
        }
    };

    useEffect(() => {
      // Reset selected time if the available slots change and the current selection is no longer valid
      if (selectedTime && !allTimeSlots.includes(selectedTime)) {
        setSelectedTime(null);
      }
    }, [allTimeSlots, selectedTime]);
    
    return (
        <>
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-4xl p-0 flex flex-col max-h-[90vh]">
                <DialogHeader className="p-6 pb-4">
                    <DialogTitle>Schedule New Appointment</DialogTitle>
                </DialogHeader>
                <ScrollArea className="flex-1 min-h-0">
                 <div className="grid md:grid-cols-2 gap-8 p-6 pt-0">
                  <Card className="flex flex-col">
                    <CardContent className="p-4 flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Users className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">Client</h3>
                            </div>
                            <Button variant="outline" size="sm" onClick={() => { setOpen(false); setAddClientDialogOpen(true); }}>Add New Client</Button>
                        </div>
                        <div className="relative">
                          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="Search client..." className="pl-8" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        </div>
                        <ScrollArea className="h-60 md:h-auto flex-grow rounded-md border">
                          <div className="p-2">
                              {filteredClients.map((client, index) => (
                                  <div key={client.id}>
                                      <div
                                          className={cn("p-3 rounded-md cursor-pointer hover:bg-muted", selectedClientId === client.id && "bg-muted border border-primary")}
                                          onClick={() => setSelectedClientId(client.id)}
                                      >
                                          <p className="font-semibold">{client.name}</p>
                                          <p className="text-sm text-muted-foreground">{client.phone}</p>
                                          <p className="text-sm text-muted-foreground">{client.address}</p>
                                      </div>
                                      {index < filteredClients.length - 1 && <Separator />}
                                  </div>
                              ))}
                          </div>
                        </ScrollArea>
                    </CardContent>
                  </Card>

                  <Card className="flex flex-col">
                    <CardContent className="p-4 space-y-4 flex flex-col">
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
                                    className={cn(
                                      "w-full justify-start text-left font-normal",
                                      !date && "text-muted-foreground"
                                    )}
                                  >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                  <Calendar
                                    mode="single"
                                    selected={date}
                                    onSelect={(d) => d && setDate(d)}
                                  />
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
                                {(settings.appointmentTypes || []).map(type => (
                                    <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2 flex flex-col">
                            <Label>Available Time Slots</Label>
                            <div className="flex flex-col gap-2">
                                {availableTimeSlots.map((slot) => (
                                <div
                                    key={slot.time}
                                    className={cn(
                                    "rounded-md border p-3 cursor-pointer flex justify-between items-center",
                                    selectedTime === slot.time && "border-primary ring-2 ring-primary",
                                    slot.available <= 0 ? "opacity-50 cursor-not-allowed bg-muted" : "hover:bg-muted"
                                    )}
                                    onClick={() => slot.available > 0 && setSelectedTime(slot.time)}
                                >
                                    <div className='flex items-center gap-2'>
                                        <Clock className="h-4 w-4 text-muted-foreground" />
                                        <span className="font-semibold">{slot.time}</span>
                                    </div>
                                    {slot.available > 0 ? (
                                    <span className="text-sm text-green-600 font-semibold">{slot.available} slots left</span>
                                    ) : (
                                    <span className="text-sm text-red-500 font-semibold">Full</span>
                                    )}
                                </div>
                                ))}
                            </div>
                          </div>
                        </div>
                    </CardContent>
                  </Card>
                </div>
              </ScrollArea>
              <DialogFooter className="p-6 pt-4 border-t flex-col sm:flex-row sm:justify-end gap-2">
                  <Button variant="outline" onClick={() => setOpen(false)} className="w-full sm:w-auto">Cancel</Button>
                  <Button onClick={handleBookAppointment} className="w-full sm:w-auto">Book Appointment</Button>
              </DialogFooter>
            </DialogContent>
        </Dialog>
        <Dialog open={addClientDialogOpen} onOpenChange={setAddClientDialogOpen}>
            <AddClientDialog onClientAdded={handleClientAdded} onDialogClose={() => setAddClientDialogOpen(false)} />
        </Dialog>
        </>
    );
}
