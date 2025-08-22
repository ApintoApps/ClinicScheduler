
'use client';

import { useState, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generateSMSReminder } from '@/ai/flows/generate-sms-reminder';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Client } from '@/lib/data';

const FormSchema = z.object({
  clientName: z.string().min(2, 'Client name must be at least 2 characters.'),
  appointmentDetails: z.string().min(10, 'Appointment details must be at least 10 characters.'),
});

type FormValues = z.infer<typeof FormSchema>;

interface ReminderFormProps {
    selectedClient: Client | null;
    appointmentDetails?: string;
    onReminderSent?: () => void;
}

export function ReminderForm({ selectedClient, appointmentDetails, onReminderSent }: ReminderFormProps) {
  const [generatedSms, setGeneratedSms] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      clientName: '',
      appointmentDetails: ''
    }
  });

  useEffect(() => {
    if (selectedClient) {
        setValue('clientName', selectedClient.name);
    } else {
        reset({ clientName: '', appointmentDetails: appointmentDetails || '' });
    }
    if (appointmentDetails) {
        setValue('appointmentDetails', appointmentDetails);
    }
  }, [selectedClient, appointmentDetails, setValue, reset]);

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setError(null);
    setGeneratedSms(null);
    try {
      const result = await generateSMSReminder(data);
      setGeneratedSms(result.smsReminder);
    } catch (e) {
      console.error(e);
      setError('Failed to generate SMS. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendSms = () => {
    // In a real app, you would integrate with an SMS service here.
    toast({
        title: "Reminder Sent!",
        description: `SMS reminder sent to ${selectedClient?.name}.`,
        variant: "success",
    });
    if (onReminderSent) {
        onReminderSent();
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="clientName">Client Name</Label>
          <Input id="clientName" {...register('clientName')} placeholder="Select a client from the list" readOnly />
          {errors.clientName && <p className="text-sm text-destructive">{errors.clientName.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="appointmentDetails">Appointment Details</Label>
          <Textarea
            id="appointmentDetails"
            {...register('appointmentDetails')}
            placeholder="e.g., Routine check-up on Friday, August 1st at 10:30 AM"
            rows={appointmentDetails ? 3 : 1}
            readOnly={!!appointmentDetails}
          />
          {errors.appointmentDetails && (
            <p className="text-sm text-destructive">{errors.appointmentDetails.message}</p>
          )}
        </div>
        <Button type="submit" disabled={isLoading || !selectedClient}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Wand2 className="mr-2 h-4 w-4" />
              Generate Reminder
            </>
          )}
        </Button>
      </form>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {generatedSms && (
        <Card className="bg-secondary">
          <CardHeader>
            <CardTitle>Generated SMS</CardTitle>
            <CardDescription>Here is the AI-generated reminder message.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-secondary-foreground">{generatedSms}</p>
            <div className="mt-4 flex gap-2">
              <Button size="sm" onClick={handleSendSms}>Send SMS</Button>
              <Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(generatedSms)}>Copy Text</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
