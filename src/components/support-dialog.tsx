
'use client';

import { useState } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Wand2, Mail, MessageSquare, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { polishSupportRequest } from '@/ai/flows/support-request-flow';

interface SupportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SupportDialog({ open, onOpenChange }: SupportDialogProps) {
  const { toast } = useToast();
  const [supportDescription, setSupportDescription] = useState('');
  const [polishedDescription, setPolishedDescription] = useState('');
  const [contactMethod, setContactMethod] = useState('email');
  const [isPolishing, setIsPolishing] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handlePolishRequest = async () => {
    if (!supportDescription) return;
    setIsPolishing(true);
    try {
      const result = await polishSupportRequest({ description: supportDescription });
      setPolishedDescription(result.polishedDescription);
    } catch (error) {
      console.error(error);
      toast({
        title: "AI Polish Failed",
        description: "Could not polish the message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsPolishing(false);
    }
  };

  const handleSendSupportRequest = async () => {
    const finalDescription = polishedDescription || supportDescription;
    if (!finalDescription) {
      toast({
        title: "Cannot Send",
        description: "Please enter a description of your issue.",
        variant: "destructive",
      });
      return;
    }
    setIsSending(true);
    // Simulate sending process
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log("Support Request Sent:", {
      description: finalDescription,
      contactMethod,
    });
    
    setIsSending(false);
    onOpenChange(false);
    setSupportDescription('');
    setPolishedDescription('');
    toast({
      title: "Support Request Sent!",
      description: "Our team will get back to you shortly.",
      variant: 'success',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Contact Support</DialogTitle>
          <DialogDescription>
            Describe your issue below. Use our AI to polish your request for a faster resolution.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="support-description">Brief Description</Label>
            <Textarea
              id="support-description"
              placeholder="e.g., 'The client table isn't updating after I add a new person.'"
              value={supportDescription}
              onChange={(e) => setSupportDescription(e.target.value)}
            />
          </div>
          <Button variant="outline" onClick={handlePolishRequest} disabled={!supportDescription || isPolishing}>
             {isPolishing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
             Polish with AI
          </Button>
          {polishedDescription && (
            <div className="grid gap-2">
               <Label>Polished Description</Label>
               <Textarea
                 readOnly
                 value={polishedDescription}
                 className="bg-muted"
                 rows={4}
               />
            </div>
          )}
          <div className="grid gap-2">
            <Label>Preferred Contact Method</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Button variant={contactMethod === 'email' ? 'default' : 'outline'} className="flex flex-col h-20 gap-1" onClick={() => setContactMethod('email')}>
                    <Mail className="h-6 w-6" />
                    <span className="text-xs">Email</span>
                    <span className="text-xs font-normal text-muted-foreground">jakjoejoe@gmail.com</span>
                </Button>
                <Button variant={contactMethod === 'sms' ? 'default' : 'outline'} className="flex flex-col h-20 gap-1" onClick={() => setContactMethod('sms')}>
                    <MessageSquare className="h-6 w-6" />
                    <span className="text-xs">SMS</span>
                    <span className="text-xs font-normal text-muted-foreground">233242737120</span>
                </Button>
                <Button variant={contactMethod === 'whatsapp' ? 'default' : 'outline'} className="flex flex-col h-20 gap-1" onClick={() => setContactMethod('whatsapp')}>
                    <Phone className="h-6 w-6" />
                    <span className="text-xs">WhatsApp</span>
                    <span className="text-xs font-normal text-muted-foreground">233242737120</span>
                </Button>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSendSupportRequest} disabled={isSending}>
             {isSending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
             Send Request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
