
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileWarning, CheckCircle2, ChevronLeft, MoreVertical, Trash2 } from 'lucide-react';
import { type ImportLogEntry } from '@/lib/data';
import { format } from 'date-fns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CsvReviewDialog } from '../csv-review-dialog';
import type { IncompleteClient } from '../bulk-add-clients-dialog';
import { useToast } from '@/hooks/use-toast';
import type { Client } from '@/lib/data';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useClientManager } from '@/hooks/use-client-manager';

export default function ImportLogPage() {
    const [importLog, setImportLog] = useState<ImportLogEntry[]>([]);
    const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
    const [incompleteClients, setIncompleteClients] = useState<IncompleteClient[]>([]);
    const [selectedLog, setSelectedLog] = useState<ImportLogEntry | null>(null);
    const { toast } = useToast();
    const [logToDelete, setLogToDelete] = useState<ImportLogEntry | null>(null);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const { addClient, addBulkClients } = useClientManager();
    
    useEffect(() => {
        const savedLog = localStorage.getItem('importLog');
        if (savedLog) {
            const parsedLog = JSON.parse(savedLog).map((entry: ImportLogEntry) => ({
                ...entry,
                date: new Date(entry.date),
            }));
            setImportLog(parsedLog);
        }
    }, []);

    const handleReview = (logEntry: ImportLogEntry) => {
        const incompleteData = localStorage.getItem(`incomplete-import-${logEntry.id}`);
        if (incompleteData) {
            setSelectedLog(logEntry);
            setIncompleteClients(JSON.parse(incompleteData));
            setReviewDialogOpen(true);
        } else {
            toast({
                title: "No Incomplete Records",
                description: `There are no incomplete records for the file ${logEntry.fileName} to review.`,
            });
        }
    };

    const handleReviewComplete = useCallback((newlyValidClients: Client[], remainingIncomplete: IncompleteClient[]) => {
        if (!selectedLog) return;
        
        if (newlyValidClients.length > 0) {
            // Using addBulkClients to add all corrected clients at once
            addBulkClients(newlyValidClients, selectedLog.fileName, remainingIncomplete.length, selectedLog.id, false);
        }
        
        const updatedLog = importLog.map(log => {
            if (log.id === selectedLog.id) {
                return {
                    ...log,
                    successfulImports: log.successfulImports + newlyValidClients.length,
                    incompleteRecords: remainingIncomplete.length,
                }
            }
            return log;
        });

        localStorage.setItem('importLog', JSON.stringify(updatedLog));
        setImportLog(updatedLog.map(entry => ({...entry, date: new Date(entry.date)})));

        if (remainingIncomplete.length > 0) {
            localStorage.setItem(`incomplete-import-${selectedLog.id}`, JSON.stringify(remainingIncomplete));
        } else {
            localStorage.removeItem(`incomplete-import-${selectedLog.id}`);
        }

        setReviewDialogOpen(false);
        setSelectedLog(null);
        
        if (newlyValidClients.length > 0) {
            toast({
                title: "Clients Added",
                description: `${newlyValidClients.length} clients were added after review.`,
                variant: 'success'
            });
        }
    }, [selectedLog, importLog, toast, addBulkClients]);

    const openDeleteDialog = (log: ImportLogEntry) => {
        setLogToDelete(log);
        setDeleteConfirmOpen(true);
    };

    const handleDeleteLog = () => {
        if (logToDelete) {
            const updatedLog = importLog.filter(log => log.id !== logToDelete.id);
            localStorage.setItem('importLog', JSON.stringify(updatedLog));
            localStorage.removeItem(`incomplete-import-${logToDelete.id}`);
            setImportLog(updatedLog);

            setDeleteConfirmOpen(false);
            setLogToDelete(null);

            toast({
                title: "Log Deleted",
                description: `The import log for ${logToDelete.fileName} has been removed.`,
                variant: 'success'
            });
        }
    };
    
    return (
        <>
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Client Import Log</CardTitle>
                        <CardDescription>
                            History of all bulk client imports from CSV files.
                        </CardDescription>
                    </div>
                     <Button asChild variant="outline" size="sm" className="gap-1">
                        <Link href="/dashboard/clients">
                            <ChevronLeft className="h-4 w-4" />
                            Back to Clients
                        </Link>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>File Name</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Successful</TableHead>
                            <TableHead>Incomplete</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {importLog.length > 0 ? (
                            importLog.map(log => (
                                <TableRow key={log.id}>
                                    <TableCell>{format(new Date(log.date), 'PPP p')}</TableCell>
                                    <TableCell className="font-medium">{log.fileName}</TableCell>
                                    <TableCell>
                                        {log.incompleteRecords > 0 ? (
                                            <Badge variant="destructive" className="gap-1">
                                                <FileWarning className="h-3.5 w-3.5"/>
                                                Needs Review
                                            </Badge>
                                        ) : (
                                            <Badge className="gap-1 bg-green-100 text-green-800">
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                Completed
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>{log.successfulImports}</TableCell>
                                    <TableCell>{log.incompleteRecords}</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                {log.incompleteRecords > 0 && (
                                                    <DropdownMenuItem onSelect={() => handleReview(log)}>
                                                        Review
                                                    </DropdownMenuItem>
                                                )}
                                                <DropdownMenuItem onSelect={() => openDeleteDialog(log)} className="text-destructive">
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                                    No import history found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
             <CardFooter>
                <div className="text-xs text-muted-foreground">
                    Showing <strong>{importLog.length}</strong> of <strong>{importLog.length}</strong> log entries.
                </div>
            </CardFooter>
        </Card>
        
        {reviewDialogOpen && selectedLog && (
          <CsvReviewDialog
            incompleteClients={incompleteClients}
            onOpenChange={setReviewDialogOpen}
            onReviewComplete={handleReviewComplete}
            onDialogClose={() => setReviewDialogOpen(false)}
          />
        )}

        <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently delete the import log for <strong>{logToDelete?.fileName}</strong>. This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setLogToDelete(null)}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteLog}>Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
        </>
    );
}
