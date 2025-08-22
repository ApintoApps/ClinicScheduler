
'use client';

import { MoreVertical, Search, Eye, ArrowUpDown } from "lucide-react"
import { useState, useMemo } from "react";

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
import { initialClientsData } from "@/lib/data";
import { AddClientDialog } from "./add-client-dialog";
import { EditClientDialog } from "./edit-client-dialog";
import type { Client } from "@/lib/data";

type SortConfig = {
    key: keyof Client;
    direction: 'ascending' | 'descending';
} | null;


export default function ClientsPage() {
  const [clients, setClients] = useState(initialClientsData);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [viewClientOpen, setViewClientOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const handleAddClient = (newClient: Client) => {
    setClients(prev => [...prev, newClient]);
  }

  const handleUpdateClient = (updatedClient: Client) => {
    setClients(prev => prev.map(client => client.phone === updatedClient.phone ? updatedClient : client));
    setEditOpen(false);
    setEditingClient(null);
  }

  const handleDeleteClient = () => {
    if (clientToDelete) {
        setClients(prev => prev.filter(client => client.phone !== clientToDelete.phone));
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
      return (nameMatch || phoneMatch || addressMatch) && statusMatch;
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
  }, [clients, searchTerm, statusFilter, sortConfig]);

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
            </div>
            <AddClientDialog onClientAdded={handleAddClient} />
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
