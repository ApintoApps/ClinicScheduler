
'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Client } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";

interface AddClientDialogProps {
  onClientAdded: (client: Client) => void;
  onDialogClose: () => void;
}

export function AddClientDialog({ onClientAdded, onDialogClose }: AddClientDialogProps) {
  const [newClient, setNewClient] = useState({
    name: '',
    phone: '',
    address: '',
    gestationalAge: '',
    status: 'Active',
    avatar: 'https://placehold.co/40x40.png'
  });
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    if (id === 'gestationalAge' && value !== '' && !/^\d+$/.test(value)) {
      return; // Allow only numbers
    }
    setNewClient(prev => ({ ...prev, [id]: value }));
  }

  const handleAddClient = () => {
    if (!newClient.name || !newClient.phone || !newClient.address || !newClient.gestationalAge) {
      toast({
        title: "Missing Information",
        description: "Please fill out all fields to add a new client.",
        variant: "destructive"
      });
      return;
    }
    const avatarText = newClient.name.split(' ').map(n => n[0]).join('').toUpperCase();
    const newClientWithAvatar: Client = { 
        ...newClient, 
        gestationalAge: `${newClient.gestationalAge} weeks`,
        avatar: `https://placehold.co/40x40.png?text=${avatarText}` 
    };
    onClientAdded(newClientWithAvatar);
    setNewClient({
        name: '',
        phone: '',
        address: '',
        gestationalAge: '',
        status: 'Active',
        avatar: 'https://placehold.co/40x40.png'
    });
  }

  return (
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Client</DialogTitle>
          <DialogDescription>
            Fill in the form below to add a new client to the system.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">Name</Label>
            <Input id="name" placeholder="e.g. Afi Mawuli" className="col-span-3" value={newClient.name} onChange={handleInputChange} />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="phone" className="text-right">Phone</Label>
            <Input id="phone" placeholder="e.g. 024 123 4567" className="col-span-3" value={newClient.phone} onChange={handleInputChange} />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="address" className="text-right">Address</Label>
            <Input id="address" placeholder="e.g. 123 Palm St, Accra" className="col-span-3" value={newClient.address} onChange={handleInputChange} />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="gestationalAge" className="text-right">Gest. Age (wks)</Label>
            <Input id="gestationalAge" type="text" placeholder="e.g. 32" className="col-span-3" value={newClient.gestationalAge} onChange={handleInputChange} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onDialogClose}>Cancel</Button>
          <Button type="submit" onClick={handleAddClient}>Add Client</Button>
        </DialogFooter>
      </DialogContent>
  );
}
