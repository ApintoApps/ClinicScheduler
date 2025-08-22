

'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReminderForm } from './reminder-form';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useClientManager } from '@/hooks/use-client-manager';
import type { Client } from '@/lib/data';


export default function RemindersPage() {
  const { clients } = useClientManager();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.phone.includes(searchTerm)
  );

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
        <Card>
            <CardHeader>
                <CardTitle>Select a Client</CardTitle>
                <CardDescription>
                    Search for a client to send a reminder to.
                </CardDescription>
                 <div className="relative pt-2">
                    <Search className="absolute left-2.5 top-4 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search clients..." 
                        className="pl-8" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-96">
                    <Table>
                        <TableBody>
                            {filteredClients.map(client => (
                                <TableRow 
                                    key={client.phone} 
                                    onClick={() => setSelectedClient(client)}
                                    className={`cursor-pointer ${selectedClient?.phone === client.phone ? 'bg-muted' : ''}`}
                                >
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Image src={client.avatar} alt={client.name} width={40} height={40} className="rounded-full" data-ai-hint="woman portrait" />
                                            <div>
                                                <p className="font-medium">{client.name}</p>
                                                <p className="text-sm text-muted-foreground">{client.phone}</p>
                                                <p className="text-sm text-muted-foreground hidden sm:block">{client.address}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </ScrollArea>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
            <CardTitle>Generate SMS Reminder</CardTitle>
            <CardDescription>
                Use our AI to craft a personalized SMS reminder for your clients. Just provide the
                client's name and their appointment details.
            </CardDescription>
            </CardHeader>
            <CardContent>
                <ReminderForm selectedClient={selectedClient} />
            </CardContent>
        </Card>
    </div>
  );
}

    