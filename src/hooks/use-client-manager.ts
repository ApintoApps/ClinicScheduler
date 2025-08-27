
'use client';

import { useCallback } from 'react';
import { useLocalStorageManager } from './use-local-storage-manager';
import { initialClientsData, type Client, type ImportLogEntry, clientStatusData, type ClientStatus } from '@/lib/data';
import { useToast } from './use-toast';
import type { IncompleteClient } from '@/app/dashboard/clients/bulk-add-clients-dialog';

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
        setData: setImportLog,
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

    const addBulkClients = useCallback((
        newClients: Omit<Client, 'id' | 'avatar' | 'lastUpdatedAt'>[], 
        fileName: string, 
        incompleteRecords: IncompleteClient[], 
        importId: string
    ) => {
        const newClientsWithAvatars = newClients.map(client => {
            const avatarText = client.name.split(' ').map(n => n[0]).join('').toUpperCase();
            return { 
                ...client, 
                id: `client-${Date.now()}-${Math.random()}`,
                avatar: `https://placehold.co/40x40.png?text=${avatarText}`,
                lastUpdatedAt: new Date().toISOString() 
            };
        });
        
        if (newClientsWithAvatars.length > 0) {
            addBulkClientsDirectly(newClientsWithAvatars);
        }
        
        const existingLogEntry = importLog.find(log => log.id === importId);
        
        if (existingLogEntry) {
            // This is a review session, update the existing log
            const updatedLogEntry = {
                ...existingLogEntry,
                successfulImports: existingLogEntry.successfulImports + newClients.length,
                incompleteRecords: incompleteRecords.length,
            };
            updateLogEntry(log => log.id === importId, updatedLogEntry);

            if (incompleteRecords.length > 0) {
                localStorage.setItem(`incomplete-import-${importId}`, JSON.stringify(incompleteRecords));
            } else {
                localStorage.removeItem(`incomplete-import-${importId}`);
            }

        } else {
            // This is a new import
            const logEntry: ImportLogEntry = {
                id: importId,
                date: new Date().toISOString(),
                fileName,
                successfulImports: newClients.length,
                incompleteRecords: incompleteRecords.length,
            };
            addLogEntryDirectly(logEntry);

            if (incompleteRecords.length > 0) {
                localStorage.setItem(`incomplete-import-${importId}`, JSON.stringify(incompleteRecords));
            }
        }

    }, [addBulkClientsDirectly, addLogEntryDirectly, updateLogEntry, importLog]);
    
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
        setImportLog,
        addClient,
        addBulkClients,
        updateClient,
        deleteClient,
        getClientById,
        updateLogEntry,
    };
}
