import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReminderForm } from './reminder-form';

export default function RemindersPage() {
  return (
    <div className="flex justify-center items-start pt-10">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Generate SMS Reminder</CardTitle>
          <CardDescription>
            Use our AI to craft a personalized SMS reminder for your clients. Just provide the
            client's name and their appointment details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ReminderForm />
        </CardContent>
      </Card>
    </div>
  );
}
