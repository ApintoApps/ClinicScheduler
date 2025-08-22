
'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle } from "lucide-react";
import type { Client } from "@/lib/data";

interface AddClientDialogProps {
  onClientAdded: (client: Client) => void;
}

export function AddClientDialog({ onClientAdded }: AddClientDialogProps) {
  const [open, setOpen] = useState(false);
  const [newClient, setNewClient] = useState({
    name: '',
    phone: '',
    address: '',
    gestationalAge: '',
    status: 'Active',
    avatar: 'https://placehold.co/40x40.png'
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setNewClient(prev => ({ ...prev, [id]: value }));
  }

  const handleAddClient = () => {
    if (newClient.name && newClient.phone && newClient.address && newClient.gestationalAge) {
      const avatarText = newClient.name.split(' ').map(n => n[0]).join('').toUpperCase();
      const newClientWithAvatar: Client = { ...newClient, avatar: `https://placehold.co/40x40.png?text=${avatarText}` };
      onClientAdded(newClientWithAvatar);
      setNewClient({
        name: '',
        phone: '',
        address: '',
        gestationalAge: '',
        status: 'Active',
        avatar: 'https://placehold.co/40x40.png'
      });
      setOpen(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1">
          <PlusCircle className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
            Add Client
          </span>
        </Button>
      </DialogTrigger>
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
            <Label htmlFor="gestationalAge" className="text-right">Gest. Age</Label>
            <Input id="gestationalAge" placeholder="e.g. 32 weeks" className="col-span-3" value={newClient.gestationalAge} onChange={handleInputChange} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit" onClick={handleAddClient}>Add Client</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
