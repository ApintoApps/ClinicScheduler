
'use client';

import { useCallback } from 'react';
import { useLocalStorageManager } from './use-local-storage-manager';
import { initialClientsData, type Client, type ImportLogEntry, clientStatusData, type ClientStatus } from '@/lib/data';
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

    const { data: clientStatuses } = useLocalStorageManager<ClientStatus>('clientStatuses', clientStatusData);

    const {
        data: importLog,
        addItem: addLogEntryDirectly,
        updateItem: updateLogEntry,
    } = useLocalStorageManager<ImportLogEntry>('importLog', []);

    const addClient = useCallback((newClientData: Omit<Client, 'id' | 'avatar' | 'lastUpdatedAt' | 'clientStatusId'>): Client | undefined => {
        const avatarText = newClientData.name.split(' ').map(n => n[0]).join('').toUpperCase();
        const activeStatusId = clientStatuses.find(cs => cs.name === 'Active')?.id;

        if (!activeStatusId) {
            toast({
                title: "Error",
                description: "Default 'Active' client status not found.",
                variant: "destructive"
            });
            return;
        }

        const clientWithAvatar: Client = { 
            ...newClientData, 
            id: `client-${Date.now()}`,
            clientStatusId: activeStatusId,
            avatar: `https://placehold.co/40x40.png?text=${avatarText}`,
            lastUpdatedAt: new Date().toISOString()
        };
        addClientDirectly(clientWithAvatar);
        toast({
            title: "Client Added",
            description: `${newClientData.name} has been successfully added.`,
            variant: "success",
        });
        return clientWithAvatar;
    }, [addClientDirectly, toast, clientStatuses]);

    const addBulkClients = useCallback((newClients: Client[], fileName: string, incompleteCount: number, importId: string, createLog = true) => {
        const newClientsWithAvatars = newClients.map(client => {
            if (!client.name) return { ...client, avatar: 'https://placehold.co/40x40.png', lastUpdatedAt: new Date().toISOString() };
            const avatarText = client.name.split(' ').map(n => n[0]).join('').toUpperCase();
            return { ...client, avatar: `https://placehold.co/40x40.png?text=${avatarText}`, lastUpdatedAt: new Date().toISOString() };
        });
        
        if (newClientsWithAvatars.length > 0) {
            addBulkClientsDirectly(newClientsWithAvatars);
        }
        
        if (createLog) {
            const logEntry: ImportLogEntry = {
                id: importId,
                date: new Date().toISOString(),
                fileName,
                successfulImports: newClients.length,
                incompleteRecords: incompleteCount,
            };
            addLogEntryDirectly(logEntry);
        }

    }, [addBulkClientsDirectly, addLogEntryDirectly]);
    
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

    const getClientById = useCallback((id: string) => {
        return clients.find(client => client.id === id);
    }, [clients]);

    return {
        clients,
        clientStatuses,
        importLog,
        addClient,
        addBulkClients,
        updateClient,
        deleteClient,
        getClientById,
        updateLogEntry,
    };
}
