
'use client';

import { useState, useMemo } from "react";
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

interface CsvReviewDialogProps {
    incompleteClients: IncompleteClient[];
    onOpenChange: (open: boolean) => void;
    onReviewComplete: (newlyValidClients: Client[]) => void;
}

const requiredHeaders = ['name', 'phone', 'address', 'gestationalAge'] as const;

export function CsvReviewDialog({ incompleteClients, onOpenChange, onReviewComplete }: CsvReviewDialogProps) {
    const [editingClients, setEditingClients] = useState<IncompleteClient[]>(incompleteClients);
    const { toast } = useToast();

    const handleInputChange = (index: number, field: keyof Client, value: string) => {
        const updatedClients = [...editingClients];
        const clientToUpdate = { ...updatedClients[index], [field]: value };
        
        // Re-validate the row
        const errors: string[] = [];
        requiredHeaders.forEach(header => {
            if (!clientToUpdate[header] || String(clientToUpdate[header]).trim() === '') {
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

        editingClients.forEach(client => {
            if (client.errors.length === 0) {
                newlyValidClients.push({
                    name: client.name!,
                    phone: client.phone!,
                    address: client.address!,
                    gestationalAge: client.gestationalAge!,
                    status: 'Active',
                    avatar: ''
                });
            } else {
                remainingIncompleteClients.push(client);
            }
        });

        if (newlyValidClients.length > 0) {
            onReviewComplete(newlyValidClients);
        }

        setEditingClients(remainingIncompleteClients);

        if (remainingIncompleteClients.length === 0) {
            toast({
                title: "Review Complete",
                description: "All incomplete records have been processed.",
                variant: 'success'
            });
            onOpenChange(false);
        } else {
            toast({
                title: `${newlyValidClients.length} Client(s) Saved`,
                description: `${remainingIncompleteClients.length} records still need review.`,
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
                    <Alert>
                        <Lightbulb className="h-4 w-4" />
                        <AlertTitle>How to proceed:</AlertTitle>
                        <AlertDescription>
                            Fill in the missing data for each client. Click "Save Validated Clients" to add the completed records.
                            Any rows that are still incomplete will remain for further editing.
                        </AlertDescription>
                    </Alert>
                    <ScrollArea className="h-[50vh] border rounded-md">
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
                                                    value={client[header] || ''}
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
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
                    <Button onClick={handleProcessAndSave}>Save Validated Clients</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
