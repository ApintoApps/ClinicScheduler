
'use client';

import { MoreVertical, Search, Eye, ArrowUpDown, Filter, PlusCircle, Upload, UploadCloud, ChevronDown, History, FileDown } from "lucide-react"
import { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { Input } from "@/components/ui/input"
import Image from "next/image"
import type { Client, ClientStatus } from "@/lib/data";
import { EditClientDialog } from "./edit-client-dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { AddClientDialog } from "./add-client-dialog";
import { BulkAddClientsDialog } from "./bulk-add-clients-dialog";
import { useClientManager } from "@/hooks/use-client-manager";
import { ClientDetailsDialog } from "@/components/client-details-dialog";
import { getClientStatusBadgeClass, calculateCurrentGestationalAge } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";


type SortConfig = {
    key: keyof Client;
    direction: 'ascending' | 'descending';
} | null;

type GestationalAgeFilter = {
    condition: 'equals' | 'greater' | 'less' | 'range';
    value1: number | '';
    value2: number | '';
};

type EnrichedClient = Client & {
    status: ClientStatus | undefined;
}


export default function ClientsPage() {
  const { 
    clients, 
    addClient, 
    updateClient, 
    deleteClient,
    clientStatuses,
    forceUpdate
  } = useClientManager();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Transferred" | "Inactive">("All");
  const [gestationalAgeFilter, setGestationalAgeFilter] = useState<GestationalAgeFilter>({ condition: 'equals', value1: '', value2: ''});
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);
  
  const [selectedClientForView, setSelectedClientForView] = useState<EnrichedClient | null>(null);
  const [editingClient, setEditingClient] = useState<EnrichedClient | null>(null);
  const [clientToDelete, setClientToDelete] = useState<EnrichedClient | null>(null);

  const [addClientDialogOpen, setAddClientDialogOpen] = useState(false);
  const [bulkAddDialogOpen, setBulkAddDialogOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewClientOpen, setViewClientOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  useEffect(() => {
    const statusParam = searchParams.get('status');
    if (statusParam && ['Active', 'Transferred', 'Inactive'].includes(statusParam)) {
      setStatusFilter(statusParam as "Active" | "Transferred" | "Inactive");
    }
  }, [searchParams]);
  
  const handleImportComplete = useCallback(() => {
    forceUpdate();
    setBulkAddDialogOpen(false);
  },[forceUpdate]);

  const handleAddClient = (newClientData: Omit<Client, 'id' | 'avatar' | 'lastUpdatedGestAgeAt' | 'clientStatusId'>) => {
    addClient(newClientData);
    setAddClientDialogOpen(false);
  }

  const handleUpdateClient = (originalPhone: string, updatedClient: Client) => {
    updateClient(originalPhone, updatedClient);
    setEditOpen(false);
    setEditingClient(null);
  }

  const handleDeleteClient = () => {
    if (clientToDelete) {
        deleteClient(clientToDelete.phone);
        setDeleteConfirmOpen(false);
        setClientToDelete(null);
    }
  }

  const openDeleteDialog = (client: EnrichedClient) => {
    setClientToDelete(client);
    setDeleteConfirmOpen(true);
  }
  
  const openEditDialog = (client: EnrichedClient) => {
    setEditingClient({ ...client });
    setEditOpen(true);
  }

  const handleViewClient = (client: EnrichedClient) => {
    setSelectedClientForView(client);
    setViewClientOpen(true);
  };

  const enrichedClients = useMemo(() => {
    return clients.map(client => ({
        ...client,
        status: clientStatuses.find(s => s.id === client.clientStatusId)
    }));
  }, [clients, clientStatuses]);

  const sortedClients = useMemo(() => {
    let sortableClients: EnrichedClient[] = [...enrichedClients];

    // Filtering
    sortableClients = sortableClients.filter(client => {
      const lowercasedSearchTerm = searchTerm.toLowerCase();
      const nameMatch = client.name.toLowerCase().includes(lowercasedSearchTerm);
      const phoneMatch = client.phone.toLowerCase().includes(lowercasedSearchTerm);
      const addressMatch = client.address.toLowerCase().includes(lowercasedSearchTerm);
      const statusMatch = statusFilter === 'All' || client.status?.name === statusFilter;

      const currentGestationalAge = parseInt(calculateCurrentGestationalAge(client.gestationalAge, client.lastUpdatedGestAgeAt).split(' ')[0]);
      let gestAgeMatch = true;
      if (gestationalAgeFilter.value1 !== '') {
          switch (gestationalAgeFilter.condition) {
              case 'equals':
                  gestAgeMatch = currentGestationalAge === gestationalAgeFilter.value1;
                  break;
              case 'greater':
                  gestAgeMatch = currentGestationalAge > gestationalAgeFilter.value1;
                  break;
              case 'less':
                  gestAgeMatch = currentGestationalAge < gestationalAgeFilter.value1;
                  break;
              case 'range':
                  gestAgeMatch = gestationalAgeFilter.value2 !== '' && currentGestationalAge >= gestationalAgeFilter.value1 && currentGestationalAge <= gestationalAgeFilter.value2;
                  break;
          }
      }

      return (nameMatch || phoneMatch || addressMatch) && statusMatch && gestAgeMatch;
    });

    // Sorting
    if (sortConfig !== null) {
      sortableClients.sort((a, b) => {
        let valA: string | number = a[sortConfig.key as keyof Client];
        let valB: string | number = b[sortConfig.key as keyof Client];

        if (sortConfig.key === 'gestationalAge') {
            valA = parseInt(calculateCurrentGestationalAge(a.gestationalAge, a.lastUpdatedGestAgeAt).split(' ')[0]);
            valB = parseInt(calculateCurrentGestationalAge(b.gestationalAge, b.lastUpdatedGestAgeAt).split(' ')[0]);
        }
        
        if (sortConfig.key === 'clientStatusId') {
            valA = a.status?.name || '';
            valB = b.status?.name || '';
        }

        if (valA < valB) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (valA > valB) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableClients;
  }, [enrichedClients, searchTerm, statusFilter, sortConfig, gestationalAgeFilter]);

  const requestSort = (key: keyof EnrichedClient) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key: key as keyof Client, direction });
  };

  const getSortIndicator = (key: keyof Client) => {
    if (!sortConfig || sortConfig.key !== key) {
      return <ArrowUpDown className="h-4 w-4 ml-2 opacity-50" />;
    }
    return sortConfig.direction === 'ascending' ? '▲' : '▼';
  };

  const resetGestationalAgeFilter = () => {
    setGestationalAgeFilter({ condition: 'equals', value1: '', value2: ''});
  }
  
  const downloadAsCSV = (data: EnrichedClient[], filename: string) => {
    if (data.length === 0) {
      toast({
        title: "No data to download",
        description: "The current filter has no results.",
        variant: "destructive"
      });
      return;
    }
    const headers = ['name', 'phone', 'address', 'gestationalAge', 'status'];
    const csvContent = [
        headers.join(','),
        ...data.map(row => [
            `"${row.name}"`,
            row.phone,
            `"${row.address}"`,
            calculateCurrentGestationalAge(row.gestationalAge, row.lastUpdatedGestAgeAt),
            row.status?.name
        ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
        URL.revokeObjectURL(link.href);
    }
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input type="search" placeholder="Search clients..." className="pl-8 w-full sm:w-48 h-9" onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
                <SelectTrigger className="w-full sm:w-[180px] h-9">
                    <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="All">All Statuses</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Transferred">Transferred</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
               <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="gap-1 w-full sm:w-auto h-9">
                        <Filter className="h-3.5 w-3.5" />
                        Gest. Age
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto sm:w-96">
                        <div className="grid gap-4">
                            <div className="space-y-2">
                                <h4 className="font-medium leading-none">Filter by Gestational Age</h4>
                                <p className="text-sm text-muted-foreground">
                                    Select a condition and enter values in weeks.
                                </p>
                            </div>
                            <div className="grid gap-2">
                                <Label>Condition</Label>
                                <Select 
                                  value={gestationalAgeFilter.condition} 
                                  onValueChange={(value) => setGestationalAgeFilter(prev => ({ ...prev, condition: value as any }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select condition" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="equals">is equal to</SelectItem>
                                        <SelectItem value="greater">is greater than</SelectItem>
                                        <SelectItem value="less">is less than</SelectItem>
                                        <SelectItem value="range">is between</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="gest-age-1">
                                        {gestationalAgeFilter.condition === 'range' ? 'From (weeks)' : 'Weeks'}
                                    </Label>
                                    <Input 
                                        id="gest-age-1" 
                                        type="number" 
                                        placeholder="e.g. 30" 
                                        value={gestationalAgeFilter.value1}
                                        onChange={(e) => setGestationalAgeFilter(prev => ({...prev, value1: e.target.value === '' ? '' : parseInt(e.target.value)}))}
                                    />
                                </div>
                                {gestationalAgeFilter.condition === 'range' && (
                                     <div className="grid gap-2">
                                        <Label htmlFor="gest-age-2">To (weeks)</Label>
                                        <Input 
                                            id="gest-age-2" 
                                            type="number" 
                                            placeholder="e.g. 34" 
                                            value={gestationalAgeFilter.value2}
                                            onChange={(e) => setGestationalAgeFilter(prev => ({...prev, value2: e.target.value === '' ? '' : parseInt(e.target.value)}))}
                                        />
                                    </div>
                                )}
                            </div>
                             <Button variant="outline" onClick={resetGestationalAgeFilter}>
                                Clear Filter
                             </Button>
                        </div>
                    </PopoverContent>
                </Popover>
            </div>
            <div className="flex items-center gap-2 self-end">
                <Button size="sm" variant="outline" onClick={() => downloadAsCSV(sortedClients, 'clients_export')}>
                  <FileDown className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Export</span>
                </Button>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="outline" className="gap-1">
                          <UploadCloud className="h-3.5 w-3.5" />
                          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Import
                          </span>
                          <ChevronDown className="h-3.5 w-3.5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => setBulkAddDialogOpen(true)}>
                            <Upload className="mr-2 h-4 w-4" />
                            Import New File
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href="/dashboard/clients/import-log">
                                <History className="mr-2 h-4 w-4" />
                                View Import Log
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <Dialog open={bulkAddDialogOpen} onOpenChange={setBulkAddDialogOpen}>
                    <BulkAddClientsDialog onDialogClose={() => setBulkAddDialogOpen(false)} onImportComplete={handleImportComplete} />
                </Dialog>

                <Dialog open={addClientDialogOpen} onOpenChange={setAddClientDialogOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm">
                          <PlusCircle className="h-3.5 w-3.5" />
                          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Add Client
                          </span>
                        </Button>
                    </DialogTrigger>
                    <AddClientDialog onClientAdded={handleAddClient} onDialogClose={() => setAddClientDialogOpen(false)} />
                </Dialog>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[30%]">
                <Button variant="ghost" onClick={() => requestSort('name')} className="px-0 hover:bg-transparent">
                  Name
                  {getSortIndicator('name')}
                </Button>
              </TableHead>
              <TableHead className="hidden md:table-cell w-[20%]">
                <Button variant="ghost" onClick={() => requestSort('phone')} className="px-0 hover:bg-transparent">
                  Phone
                  {getSortIndicator('phone')}
                </Button>
              </TableHead>
              <TableHead className="hidden md:table-cell w-[25%]">
                <Button variant="ghost" onClick={() => requestSort('address')} className="px-0 hover:bg-transparent">
                  Address
                  {getSortIndicator('address')}
                </Button>
              </TableHead>
              <TableHead className="hidden md:table-cell w-[10%]">
                <Button variant="ghost" onClick={() => requestSort('gestationalAge')} className="px-0 hover:bg-transparent">
                  Current Gest. Age
                  {getSortIndicator('gestationalAge')}
                </Button>
              </TableHead>
               <TableHead className="w-[10%]">
                <Button variant="ghost" onClick={() => requestSort('clientStatusId')} className="px-0 hover:bg-transparent">
                  Status
                  {getSortIndicator('clientStatusId')}
                </Button>
              </TableHead>
              <TableHead className="w-[5%]">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedClients.map((client) => (
              <TableRow key={client.phone}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <Image src={client.avatar} alt={client.name} width={40} height={40} className="rounded-full" data-ai-hint="woman portrait" />
                    <div className="flex flex-col">
                        <span>{client.name}</span>
                        <span className="text-muted-foreground text-sm md:hidden">{client.phone}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">{client.phone}</TableCell>
                <TableCell className="hidden md:table-cell">{client.address}</TableCell>
                <TableCell className="hidden md:table-cell">{calculateCurrentGestationalAge(client.gestationalAge, client.lastUpdatedGestAgeAt)}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={getClientStatusBadgeClass(client.status?.name || '')}>
                    {client.status?.name}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-0">
                    <Button aria-haspopup="true" size="icon" variant="ghost" onClick={() => handleViewClient(client)}>
                      <Eye className="h-4 w-4" />
                      <span className="sr-only">View client</span>
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreVertical className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onSelect={() => openEditDialog(client)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem asChild>
                           <Link href={`/dashboard/reporting?tab=appointments&client=${encodeURIComponent(client.name)}`}>View Appointments</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => openDeleteDialog(client)} className="text-destructive">Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter>
        <div className="text-xs text-muted-foreground">
          Showing <strong>1-{sortedClients.length}</strong> of <strong>{clients.length}</strong> clients
        </div>
      </CardFooter>
    </Card>

    <ClientDetailsDialog
        client={selectedClientForView}
        open={viewClientOpen}
        onOpenChange={setViewClientOpen}
    />

    <EditClientDialog 
        client={editingClient} 
        open={editOpen}
        onOpenChange={setEditOpen}
        onClientUpdated={handleUpdateClient}
    />

    <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the client
                    and remove their data from our servers.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setClientToDelete(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteClient}>Delete</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
