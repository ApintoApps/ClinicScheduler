
'use client';

import { MoreVertical, Search, Eye, ArrowUpDown, Filter, PlusCircle, Upload, UploadCloud, Download, ChevronDown, History } from "lucide-react"
import { useState, useMemo, useEffect } from "react";
import Link from "next/link";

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
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { initialClientsData, type ImportLogEntry } from "@/lib/data";
import { EditClientDialog } from "./edit-client-dialog";
import type { Client } from "@/lib/data";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { AddClientDialog } from "./add-client-dialog";
import { BulkAddClientsDialog } from "./bulk-add-clients-dialog";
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


export default function ClientsPage() {
  const [clients, setClients] = useState(initialClientsData);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [gestationalAgeFilter, setGestationalAgeFilter] = useState<GestationalAgeFilter>({ condition: 'equals', value1: '', value2: ''});
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [viewClientOpen, setViewClientOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [addClientDialogOpen, setAddClientDialogOpen] = useState(false);
  const [bulkAddDialogOpen, setBulkAddDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // This is a way to listen for updates from other components like the review dialog
    const handleStorageChange = () => {
      const allClients = localStorage.getItem('allClients');
      if (allClients) {
        setClients(JSON.parse(allClients));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    // Initial load
    const allClients = localStorage.getItem('allClients');
    if (allClients) {
        setClients(JSON.parse(allClients));
    } else {
        localStorage.setItem('allClients', JSON.stringify(initialClientsData));
    }

    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const updateClientsInStorage = (updatedClients: Client[]) => {
      setClients(updatedClients);
      localStorage.setItem('allClients', JSON.stringify(updatedClients));
      // Dispatch a custom event to notify other components if needed
      window.dispatchEvent(new Event('storage'));
  }


  const handleAddClient = (newClient: Client) => {
    const updatedClients = [...clients, newClient];
    updateClientsInStorage(updatedClients);
    setAddClientDialogOpen(false);
  }

  const handleBulkAddClients = (newClients: Client[], fileName: string, incompleteCount: number, importId: string) => {
    const newClientsWithAvatars = newClients.map(client => {
        if (!client.name) return { ...client, avatar: 'https://placehold.co/40x40.png' };
        const avatarText = client.name.split(' ').map(n => n[0]).join('').toUpperCase();
        return { ...client, avatar: `https://placehold.co/40x40.png?text=${avatarText}` };
    });
    
    if (newClientsWithAvatars.length > 0) {
        const updatedClients = [...clients, ...newClientsWithAvatars];
        updateClientsInStorage(updatedClients);
    }
    
    // Create a new log entry
    const logEntry: ImportLogEntry = {
        id: importId,
        date: new Date(),
        fileName,
        successfulImports: newClients.length,
        incompleteRecords: incompleteCount,
    };
    
    const currentLog = JSON.parse(localStorage.getItem('importLog') || '[]');
    const newLog = [logEntry, ...currentLog];
    localStorage.setItem('importLog', JSON.stringify(newLog));
  }

  const handleUpdateClient = (updatedClient: Client) => {
    const updatedClients = clients.map(client => client.phone === updatedClient.phone ? updatedClient : client)
    updateClientsInStorage(updatedClients);
    setEditOpen(false);
    setEditingClient(null);
  }

  const handleDeleteClient = () => {
    if (clientToDelete) {
        const updatedClients = clients.filter(client => client.phone !== clientToDelete.phone);
        updateClientsInStorage(updatedClients);
        setDeleteConfirmOpen(false);
        setClientToDelete(null);
    }
  }

  const openDeleteDialog = (client: Client) => {
    setClientToDelete(client);
    setDeleteConfirmOpen(true);
  }
  
  const openEditDialog = (client: Client) => {
    setEditingClient({ ...client });
    setEditOpen(true);
  }

  const sortedClients = useMemo(() => {
    let sortableClients = [...clients];

    // Filtering
    sortableClients = sortableClients.filter(client => {
      const lowercasedSearchTerm = searchTerm.toLowerCase();
      const nameMatch = client.name.toLowerCase().includes(lowercasedSearchTerm);
      const phoneMatch = client.phone.toLowerCase().includes(lowercasedSearchTerm);
      const addressMatch = client.address.toLowerCase().includes(lowercasedSearchTerm);
      const statusMatch = statusFilter === 'All' || client.status === statusFilter;

      const clientGestationalAge = parseInt(client.gestationalAge.split(' ')[0]);
      let gestAgeMatch = true;
      if (gestationalAgeFilter.value1 !== '') {
          switch (gestationalAgeFilter.condition) {
              case 'equals':
                  gestAgeMatch = clientGestationalAge === gestationalAgeFilter.value1;
                  break;
              case 'greater':
                  gestAgeMatch = clientGestationalAge > gestationalAgeFilter.value1;
                  break;
              case 'less':
                  gestAgeMatch = clientGestationalAge < gestationalAgeFilter.value1;
                  break;
              case 'range':
                  gestAgeMatch = gestationalAgeFilter.value2 !== '' && clientGestationalAge >= gestationalAgeFilter.value1 && clientGestationalAge <= gestationalAgeFilter.value2;
                  break;
          }
      }

      return (nameMatch || phoneMatch || addressMatch) && statusMatch && gestAgeMatch;
    });

    // Sorting
    if (sortConfig !== null) {
      sortableClients.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableClients;
  }, [clients, searchTerm, statusFilter, sortConfig, gestationalAgeFilter]);

  const requestSort = (key: keyof Client) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getSortIndicator = (key: keyof Client) => {
    if (!sortConfig || sortConfig.key !== key) {
      return <ArrowUpDown className="h-4 w-4 ml-2 opacity-50" />;
    }
    return sortConfig.direction === 'ascending' ? '▲' : '▼';
  };

  const handleViewClient = (client: Client) => {
    setSelectedClient(client);
    setViewClientOpen(true);
  };

  const resetGestationalAgeFilter = () => {
    setGestationalAgeFilter({ condition: 'equals', value1: '', value2: ''});
  }


  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input type="search" placeholder="Search clients..." className="pl-8 w-48" onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="All">All Statuses</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Due">Due</SelectItem>
                    <SelectItem value="Overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
               <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="gap-2">
                        <Filter className="h-4 w-4" />
                        Gest. Age
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-96">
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
            <div className="flex items-center gap-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="outline" className="gap-1">
                          <UploadCloud className="h-3.5 w-3.5" />
                          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Import Clients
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
                    <BulkAddClientsDialog onClientsAdded={handleBulkAddClients} onDialogClose={() => setBulkAddDialogOpen(false)} />
                </Dialog>

                <Dialog open={addClientDialogOpen} onOpenChange={setAddClientDialogOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm" className="gap-1">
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
                  Gest. Age
                  {getSortIndicator('gestationalAge')}
                </Button>
              </TableHead>
               <TableHead className="w-[10%]">
                <Button variant="ghost" onClick={() => requestSort('status')} className="px-0 hover:bg-transparent">
                  Status
                  {getSortIndicator('status')}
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
                    {client.name}
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">{client.phone}</TableCell>
                <TableCell className="hidden md:table-cell">{client.address}</TableCell>
                <TableCell className="hidden md:table-cell">{client.gestationalAge}</TableCell>
                <TableCell>
                  <Badge variant={
                    client.status === "Active" ? "secondary" :
                    client.status === "Due" ? "default" :
                    "destructive"
                  } className={
                    client.status === "Active" ? 'bg-green-100 text-green-800' :
                    client.status === "Due" ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {client.status}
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
                        <DropdownMenuItem>View Appointments</DropdownMenuItem>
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

    {/* View Client Dialog */}
    <Dialog open={viewClientOpen} onOpenChange={setViewClientOpen}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Client Details</DialogTitle>
                <DialogDescription>
                    Full information for {selectedClient?.name}.
                </DialogDescription>
            </DialogHeader>
            {selectedClient && (
                <div className="grid gap-4 py-4">
                    <div className="flex items-center gap-4">
                         <Image src={selectedClient.avatar} alt={selectedClient.name} width={80} height={80} className="rounded-full" data-ai-hint="woman portrait" />
                         <div>
                            <h3 className="text-lg font-bold">{selectedClient.name}</h3>
                            <p className="text-sm text-muted-foreground">{selectedClient.phone}</p>
                         </div>
                    </div>
                    <div className="space-y-2">
                        <p><strong>Status:</strong> <Badge variant={
                            selectedClient.status === "Active" ? "secondary" :
                            selectedClient.status === "Due" ? "default" :
                            "destructive"
                            } className={
                            selectedClient.status === "Active" ? 'bg-green-100 text-green-800' :
                            selectedClient.status === "Due" ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                            }>{selectedClient.status}</Badge>
                        </p>
                        <p><strong>Address:</strong> {selectedClient.address}</p>
                        <p><strong>Gest. Age:</strong> {selectedClient.gestationalAge}</p>
                    </div>
                </div>
            )}
            <DialogFooter>
                <Button variant="outline" onClick={() => setViewClientOpen(false)}>Close</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>

    {/* Edit Client Dialog */}
    <EditClientDialog 
        client={editingClient} 
        open={editOpen}
        onOpenChange={setEditOpen}
        onClientUpdated={handleUpdateClient}
    />

    {/* Delete Confirmation Dialog */}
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
