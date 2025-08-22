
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
import type { User } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";

interface ChangePasswordDialogProps {
  user: User | null;
  currentUser: { email: string; role: 'Admin' | 'Staff' };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChangePassword: (email: string, newPassword: string) => boolean;
}

export function ChangePasswordDialog({ user, currentUser, open, onOpenChange, onChangePassword }: ChangePasswordDialogProps) {
  const { toast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (!open) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  }, [open]);

  if (!user) return null;

  const isChangingOwnPassword = user.email === currentUser.email;

  const handleChangePassword = () => {
    if (isChangingOwnPassword && !currentPassword) {
      toast({ title: "Current password is required.", variant: "destructive" });
      return;
    }
    // This is a placeholder for actual current password validation
    if (isChangingOwnPassword && currentPassword === 'wrong') { // Simulate wrong password
        toast({ title: "Incorrect current password.", variant: "destructive" });
        return;
    }
    if (!newPassword || newPassword.length < 6) {
        toast({ title: "New password must be at least 6 characters long.", variant: "destructive" });
        return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "New passwords do not match.", variant: "destructive" });
      return;
    }

    const success = onChangePassword(user.email, newPassword);
    if (success) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Change Password for {user.name}</DialogTitle>
          <DialogDescription>
            Enter the new password below.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {isChangingOwnPassword && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="current-password" className="text-right">Current Password</Label>
              <Input id="current-password" type="password" className="col-span-3" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
            </div>
          )}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="new-password" className="text-right">New Password</Label>
            <Input id="new-password" type="password" className="col-span-3" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="confirm-password" className="text-right">Confirm Password</Label>
            <Input id="confirm-password" type="password" className="col-span-3" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" onClick={handleChangePassword}>Change Password</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

    