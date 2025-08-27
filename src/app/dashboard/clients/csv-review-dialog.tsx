
'use client';

import { useState } from "react";
import type { Client } from "@/lib/data";
import type { IncompleteClient } from "./bulk-add-clients-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useClientManager } from "@/hooks/use-client-manager";

interface CsvReviewDialogProps {
    incompleteClients: IncompleteClient[];
    onOpenChange: (open: boolean) => void;
    onDialogClose: () => void;
    onReviewComplete: (newlyValidClients: Client[], remainingIncomplete: IncompleteClient[]) => void;
}

type EditableClientKeys = 'name' | 'phone' | 'address' | 'gestationalAge';
const requiredHeaders: EditableClientKeys[] = ['name', 'phone', 'address', 'gestationalAge'];

export function CsvReviewDialog({ incompleteClients, onOpenChange, onDialogClose, onReviewComplete }: CsvReviewDialogProps) {
    const [editingClients, setEditingClients] = useState<IncompleteClient[]>(incompleteClients);
    const { toast } = useToast();
    const { clientStatuses } = useClientManager();

    const handleInputChange = (index: number, field: EditableClientKeys, value: string) => {
        const updatedClients = [...editingClients];
        const clientToUpdate = { ...updatedClients[index]};
        
        if (field === 'gestationalAge') {
            clientToUpdate[field] = value === '' ? '' : parseInt(value, 10);
        } else {
            clientToUpdate[field as keyof typeof clientToUpdate] = value;
        }
        
        // Re-validate the row
        const errors: string[] = [];
        requiredHeaders.forEach(header => {
            const headerValue = clientToUpdate[header as keyof typeof clientToUpdate];
            if (headerValue === undefined || headerValue === null || String(headerValue).trim() === '') {
                errors.push(header);
            }
        });
        clientToUpdate.errors = errors;

        updatedClients[index] = clientToUpdate;
        setEditingClients(updatedClients);
    };

    const handleProcessAndSave = () => {
        const newlyValidClients: Client[] = [];
        const remainingIncompleteClients: IncompleteClient[] = [];
        const activeStatusId = clientStatuses.find(cs => cs.name === 'Active')?.id;

        if (!activeStatusId) {
            toast({
                title: "Error",
                description: "Default 'Active' client status not found.",
                variant: "destructive"
            });
            return;
        }

        editingClients.forEach((client, index) => {
            if (client.errors.length === 0) {
                const avatarText = client.name?.split(' ').map(n => n[0]).join('').toUpperCase() || '';
                newlyValidClients.push({
                    id: `client-review-${Date.now()}-${index}`,
                    name: client.name!,
                    phone: client.phone!,
                    address: client.address!,
                    gestationalAge: typeof client.gestationalAge === 'string' ? parseInt(client.gestationalAge, 10) : client.gestationalAge!,
                    clientStatusId: activeStatusId,
                    avatar: `https://placehold.co/40x40.png?text=${avatarText}`,
                    lastUpdatedAt: new Date().toISOString()
                });
            } else {
                remainingIncompleteClients.push(client);
            }
        });

        if (newlyValidClients.length > 0) {
            onReviewComplete(newlyValidClients, remainingIncompleteClients);
        }

        setEditingClients(remainingIncompleteClients);

        if (remainingIncompleteClients.length === 0) {
            toast({
                title: "Review Complete",
                description: "All incomplete records have been processed.",
                variant: 'success'
            });
            onDialogClose();
        } else if (newlyValidClients.length > 0) {
            toast({
                title: `${newlyValidClients.length} Client(s) Saved`,
                description: `${remainingIncompleteClients.length} records still need review.`,
            });
        } else {
             toast({
                title: "No Changes Saved",
                description: "No records were complete. Please fill in the missing fields.",
                variant: "destructive"
            });
        }
    };

    return (
        <Dialog open={true} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Review Incomplete Clients</DialogTitle>
                    <DialogDescription>
                        Some clients from your CSV are missing required information. Please fill in the empty fields. 
                        Rows with red borders are missing data.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <Alert className="bg-white">
                        <Lightbulb className="h-4 w-4" />
                        <AlertTitle>How to proceed:</AlertTitle>
                        <AlertDescription>
                            Fill in the missing data for each client. Click "Save Validated Clients" to add the completed records.
                            Any rows that are still incomplete will remain for further editing. You can close this window and come back later via the Import Log.
                        </AlertDescription>
                    </Alert>
                    <ScrollArea className="h-[50vh] border rounded-md bg-white">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Phone</TableHead>
                                    <TableHead>Address</TableHead>
                                    <TableHead>Gest. Age</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {editingClients.map((client, index) => (
                                    <TableRow key={client.originalIndex} className={cn(client.errors.length > 0 && "bg-red-50/50")}>
                                        {requiredHeaders.map(header => (
                                            <TableCell key={header}>
                                                <Input
                                                    type={header === 'gestationalAge' ? 'number' : 'text'}
                                                    value={client[header as keyof typeof client] || ''}
                                                    onChange={(e) => handleInputChange(index, header, e.target.value)}
                                                    className={cn(client.errors.includes(header) && "border-destructive ring-destructive ring-1")}
                                                    placeholder={`Missing ${header}`}
                                                />
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onDialogClose} className="bg-white text-black hover:bg-gray-100">Close</Button>
                    <Button onClick={handleProcessAndSave}>Save Validated Clients</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
