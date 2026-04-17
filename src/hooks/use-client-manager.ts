'use client';

import { useCallback, useState, useEffect } from 'react';
import { type Client, type ClientStatus } from '@/lib/data';
import { useToast } from './use-toast';
import { getClients, addClient as addClientAction, updateClient as updateClientAction, deleteClient as deleteClientAction, getClientStatuses } from '@/lib/actions';

export function useClientManager() {
    const { toast } = useToast();
    const [clients, setClients] = useState<any[]>([]);
    const [clientStatuses, setClientStatuses] = useState<ClientStatus[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const refresh = useCallback(async () => {
        setIsLoading(true);
        try {
            const [c, s] = await Promise.all([getClients(), getClientStatuses()]);
            setClients(c);
            setClientStatuses(s as any);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const addClient = useCallback(async (newClientData: any) => {
        const activeStatusId = clientStatuses.find(cs => cs.name === 'Active')?.id || 'cs-1';
        const avatarText = newClientData.name.split(' ').map((n: any) => n[0]).join('').toUpperCase();

        const clientWithAvatar = { 
            ...newClientData, 
            id: `client-${Date.now()}`,
            clientStatusId: activeStatusId,
            avatar: `https://placehold.co/40x40.png?text=${avatarText}`,
            lastUpdatedGestAgeAt: new Date().toISOString()
        };
        
        await addClientAction(clientWithAvatar);
        toast({ title: "Client Added", description: `${newClientData.name} has been added.`, variant: "success" });
        refresh();
    }, [clientStatuses, toast, refresh]);

    const updateClient = useCallback(async (id: string, updatedClient: any) => {
        await updateClientAction(id, updatedClient);
        toast({ title: "Client Updated", description: `Information has been updated.`, variant: "success" });
        refresh();
    }, [toast, refresh]);

    const deleteClient = useCallback(async (id: string) => {
        await deleteClientAction(id);
        toast({ title: "Client Deleted", variant: "destructive" });
        refresh();
    }, [toast, refresh]);

    const getClientById = useCallback((id: string) => {
        return clients.find(client => client.id === id);
    }, [clients]);

    return {
        clients,
        clientStatuses,
        addClient,
        updateClient,
        deleteClient,
        getClientById,
        isLoading,
        forceUpdate: refresh,
    };
}
