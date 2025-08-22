
'use client';

import { useCallback } from 'react';
import { useLocalStorageManager } from './use-local-storage-manager';
import { usersData, type User } from '@/lib/data';
import { useToast } from './use-toast';

export function useUserManager() {
    const { toast } = useToast();
    const { 
        data: users,
        addItem: addUserDirectly,
        updateItem: updateUserDirectly,
        deleteItem: deleteUserDirectly,
    } = useLocalStorageManager<User>('allUsers', usersData);

    const addUser = useCallback((newUser: User) => {
        const userExists = users.some(user => user.email.toLowerCase() === newUser.email.toLowerCase());
        if (userExists) {
            toast({
                title: "User Exists",
                description: `A user with the email ${newUser.email} already exists.`,
                variant: "destructive",
            });
            return;
        }
        addUserDirectly(newUser);
        toast({
            title: "User Added",
            description: `${newUser.name} has been added and is pending approval.`,
            variant: "success",
        });
    }, [users, addUserDirectly, toast]);

    const updateUser = useCallback((updatedUser: User) => {
        updateUserDirectly(user => user.email === updatedUser.email, updatedUser);
        toast({
            title: "User Updated",
            description: `${updatedUser.name}'s information has been updated.`,
            variant: "success",
        });
    }, [updateUserDirectly, toast]);

    const deleteUser = useCallback((userEmail: string) => {
        const userToDelete = users.find(u => u.email === userEmail);
        deleteUserDirectly(user => user.email === userEmail);
        if (userToDelete) {
            toast({
                title: "User Deleted",
                description: `User ${userToDelete.name} has been removed.`,
                variant: "destructive",
            });
        }
    }, [users, deleteUserDirectly, toast]);

    const changePassword = useCallback((userEmail: string, newPassword: string): boolean => {
        // In a real app, this would involve an API call.
        // For now, we'll just log it and show a success toast.
        const user = users.find(u => u.email === userEmail);
        if (!user) return false;

        console.log(`Password for ${user.name} (${user.email}) changed to: ${newPassword}`);
        toast({
            title: "Password Changed",
            description: `The password for ${user.name} has been successfully updated.`,
            variant: "success",
        });
        return true;
    }, [users, toast]);

    return {
        users,
        addUser,
        updateUser,
        deleteUser,
        changePassword,
    };
}

    