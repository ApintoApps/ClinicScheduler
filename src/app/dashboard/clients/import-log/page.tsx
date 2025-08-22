
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileWarning, CheckCircle2, ChevronLeft } from 'lucide-react';
import { type ImportLogEntry } from '@/lib/data';
import { format } from 'date-fns';

// This would typically come from a state management solution or API call
// We'll use a simple local state for this example.
const initialImportLog: ImportLogEntry[] = [
    // Example data
    // { id: 'import-1672531200000', date: new Date('2023-01-01T12:00:00Z'), fileName: 'old_clients.csv', successfulImports: 45, incompleteRecords: 5 },
    // { id: 'import-1675209600000', date: new Date('2023-02-01T12:00:00Z'), fileName: 'new_leads.csv', successfulImports: 100, incompleteRecords: 0 },
];

export default function ImportLogPage() {
    const [importLog, setImportLog] = useState<ImportLogEntry[]>(initialImportLog);

    const handleReview = (logEntry: ImportLogEntry) => {
        // In a real app, you would retrieve the stored incomplete records
        // using the logEntry.id or fileName as a key and open the review dialog.
        alert(`Reviewing incomplete records for ${logEntry.fileName}. In a real app, this would open the review dialog.`);
        const incompleteData = sessionStorage.getItem(`incomplete-import-${logEntry.fileName}`);
        if (incompleteData) {
            // Here you would open the CsvReviewDialog and pass the parsed data
            console.log(JSON.parse(incompleteData));
        }
    };
    
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <CardTitle>Client Import Log</CardTitle>
                        <CardDescription>
                            History of all bulk client imports from CSV files.
                        </CardDescription>
                    </div>
                     <Button asChild variant="outline" size="sm" className="gap-2">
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
                                    <TableCell>{format(log.date, 'PPP p')}</TableCell>
                                    <TableCell className="font-medium">{log.fileName}</TableCell>
                                    <TableCell>
                                        {log.incompleteRecords > 0 ? (
                                            <Badge variant="destructive" className="gap-1">
                                                <FileWarning className="h-3.5 w-3.5"/>
                                                Needs Review
                                            </Badge>
                                        ) : (
                                            <Badge variant="success" className="gap-1 bg-green-100 text-green-800">
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                Completed
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>{log.successfulImports}</TableCell>
                                    <TableCell>{log.incompleteRecords}</TableCell>
                                    <TableCell className="text-right">
                                        {log.incompleteRecords > 0 && (
                                            <Button variant="outline" size="sm" onClick={() => handleReview(log)}>
                                                Review
                                            </Button>
                                        )}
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
        </Card>
    );
}
