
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { User } from "@/lib/data";

interface AddUserDialogProps {
  onUserAdded: (user: Omit<User, 'joined' | 'status'>) => void;
  onDialogClose: () => void;
}

export function AddUserDialog({ onUserAdded, onDialogClose }: AddUserDialogProps) {
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'Staff' as 'Admin' | 'Staff',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setNewUser(prev => ({ ...prev, [id]: value }));
  };

  const handleAddUser = () => {
    if (newUser.name && newUser.email && newUser.role) {
      onUserAdded(newUser);
    }
  };

  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Add New User</DialogTitle>
        <DialogDescription>
          Fill in the form below to add a new user. Their account will be 'Pending' until approved.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="name" className="text-right">Name</Label>
          <Input id="name" placeholder="e.g. John Doe" className="col-span-3" value={newUser.name} onChange={handleInputChange} />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="email" className="text-right">Email</Label>
          <Input id="email" type="email" placeholder="e.g. john.d@example.com" className="col-span-3" value={newUser.email} onChange={handleInputChange} />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="role" className="text-right">Role</Label>
            <Select value={newUser.role} onValueChange={(value: 'Admin' | 'Staff') => setNewUser(prev => ({ ...prev, role: value }))}>
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="Staff">Staff</SelectItem>
                    <SelectItem value="Admin">Admin</SelectItem>
                </SelectContent>
            </Select>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDialogClose}>Cancel</Button>
        <Button type="submit" onClick={handleAddUser}>Add User</Button>
      </DialogFooter>
    </DialogContent>
  );
}

    