
'use client';

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Client, ClientStatus } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { useClientManager } from "@/hooks/use-client-manager";

type EnrichedClient = Client & {
    status: ClientStatus | undefined;
}
interface EditClientDialogProps {
  client: EnrichedClient | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClientUpdated: (originalPhone: string, client: Client) => void;
}

export function EditClientDialog({ client, open, onOpenChange, onClientUpdated }: EditClientDialogProps) {
  const [editingClient, setEditingClient] = useState<Omit<EnrichedClient, 'lastUpdatedGestAgeAt' | 'status'> | null>(null);
  const [gestAgeValue, setGestAgeValue] = useState<number | string>('');
  const { toast } = useToast();
  const { clientStatuses } = useClientManager();

  useEffect(() => {
    if (client) {
        const { lastUpdatedGestAgeAt, status, ...clientData } = client;
        setEditingClient(clientData);
        setGestAgeValue(client.gestationalAge);
    }
  }, [client]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editingClient) {
      const { id, value } = e.target;
      setEditingClient(prev => prev ? ({ ...prev, [id]: value }) : null);
    }
  }

  const handleGestAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setGestAgeValue(value === '' ? '' : parseInt(value, 10));
  }

  const handleUpdateClient = () => {
    if (editingClient && client && gestAgeValue !== '') {
      if (!editingClient.name || !editingClient.phone || !editingClient.address) {
          toast({
              title: "Missing Information",
              description: "Please ensure all fields are filled correctly.",
              variant: "destructive",
          });
          return;
      }

      const newGestationalAge = typeof gestAgeValue === 'number' ? gestAgeValue : parseInt(gestAgeValue, 10);
      const gestAgeChanged = newGestationalAge !== client.gestationalAge;

      onClientUpdated(client.phone, {
        ...editingClient,
        gestationalAge: newGestationalAge,
        lastUpdatedGestAgeAt: gestAgeChanged ? new Date().toISOString() : client.lastUpdatedGestAgeAt,
      });
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Client</DialogTitle>
          <DialogDescription>
            Update the client's information below. Updating the gestational age will reset the calculation date to today.
          </DialogDescription>
        </DialogHeader>
        {editingClient && (
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Name</Label>
              <Input id="name" className="col-span-3" value={editingClient.name} onChange={handleInputChange} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phone" className="text-right">Phone</Label>
              <Input id="phone" className="col-span-3" value={editingClient.phone} onChange={handleInputChange} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="address" className="text-right">Address</Label>
              <Input id="address" className="col-span-3" value={editingClient.address} onChange={handleInputChange} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="gestationalAge" className="text-right">Gest. Age (wks)</Label>
              <Input id="gestationalAge" type="number" className="col-span-3" value={gestAgeValue} onChange={handleGestAgeChange} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">Status</Label>
              <Select value={editingClient.clientStatusId} onValueChange={(value: string) => setEditingClient(prev => prev ? ({ ...prev, clientStatusId: value }) : null)}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {clientStatuses.map(status => (
                    <SelectItem key={status.id} value={status.id}>{status.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" onClick={handleUpdateClient}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
