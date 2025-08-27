
'use client';

import { useCallback } from 'react';
import { useLocalStorageManager } from './use-local-storage-manager';
import { initialClientsData, type Client, type ImportLogEntry } from '@/lib/data';
import { useToast } from './use-toast';

export function useClientManager() {
    const { toast } = useToast();
    const { 
        data: clients, 
        addItem: addClientDirectly, 
        addBulkItems: addBulkClientsDirectly,
        updateItem: updateClientDirectly,
        deleteItem: deleteClientDirectly,
    } = useLocalStorageManager<Client>('allClients', initialClientsData);

    const {
        addItem: addLogEntry,
    } = useLocalStorageManager<ImportLogEntry>('importLog', []);

    const addClient = useCallback((newClient: Client) => {
        const avatarText = newClient.name.split(' ').map(n => n[0]).join('').toUpperCase();
        const clientWithAvatar: Client = { 
            ...newClient, 
            avatar: `https://placehold.co/40x40.png?text=${avatarText}`,
            lastUpdatedAt: new Date().toISOString()
        };
        addClientDirectly(clientWithAvatar);
        toast({
            title: "Client Added",
            description: `${newClient.name} has been successfully added.`,
            variant: "success",
        });
    }, [addClientDirectly, toast]);

    const addBulkClients = useCallback((newClients: Client[], fileName: string, incompleteCount: number, importId: string) => {
        const newClientsWithAvatars = newClients.map(client => {
            if (!client.name) return { ...client, avatar: 'https://placehold.co/40x40.png', lastUpdatedAt: new Date().toISOString() };
            const avatarText = client.name.split(' ').map(n => n[0]).join('').toUpperCase();
            return { ...client, avatar: `https://placehold.co/40x40.png?text=${avatarText}`, lastUpdatedAt: new Date().toISOString() };
        });
        
        if (newClientsWithAvatars.length > 0) {
            addBulkClientsDirectly(newClientsWithAvatars);
        }
        
        const logEntry: ImportLogEntry = {
            id: importId,
            date: new Date().toISOString(),
            fileName,
            successfulImports: newClients.length,
            incompleteRecords: incompleteCount,
        };
        addLogEntry(logEntry);

    }, [addBulkClientsDirectly, addLogEntry]);
    
    const updateClient = useCallback((originalPhone: string, updatedClient: Client) => {
        updateClientDirectly((client) => client.phone === originalPhone, updatedClient);
        toast({
            title: "Client Updated",
            description: `${updatedClient.name}'s information has been updated.`,
            variant: "success",
        });
    }, [updateClientDirectly, toast]);

    const deleteClient = useCallback((clientPhone: string) => {
        const clientToDelete = clients.find(c => c.phone === clientPhone);
        deleteClientDirectly((client) => client.phone === clientPhone);
        toast({
            title: "Client Deleted",
            description: `Client ${clientToDelete?.name} has been removed.`,
            variant: "destructive",
        });
    }, [clients, deleteClientDirectly, toast]);

    const getClientByPhone = useCallback((phone: string) => {
        return clients.find(client => client.phone === phone);
    }, [clients]);

    return {
        clients,
        addClient,
        addBulkClients,
        updateClient,
        deleteClient,
        getClientByPhone,
    };
}
