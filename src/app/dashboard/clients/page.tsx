
'use client';

import { MoreVertical, PlusCircle, Search, Eye, ArrowUpDown } from "lucide-react"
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
import { Label } from "@/components/ui/label"
import Image from "next/image"

type Client = {
    name: string;
    phone: string;
    address: string;
    gestationalAge: string;
    status: string;
    avatar: string;
};

type SortConfig = {
    key: keyof Client;
    direction: 'ascending' | 'descending';
} | null;


const initialClients: Client[] = [
  {
    name: "Afi Mawuli",
    phone: "024 123 4567",
    address: "123 Palm St, Accra",
    gestationalAge: "32 weeks",
    status: "Active",
    avatar: "https://placehold.co/40x40.png?text=AM"
  },
  {
    name: "Bolanle Adebayo",
    phone: "055 987 6543",
    address: "456 Baobab Ave, Kumasi",
    gestationalAge: "28 weeks",
    status: "Due",
    avatar: "https://placehold.co/40x40.png?text=BA"
  },
  {
    name: "Chidinma Okoro",
    phone: "050 555 1212",
    address: "789 Hibiscus Ln, Takoradi",
    gestationalAge: "36 weeks",
    status: "Overdue",
    avatar: "https://placehold.co/40x40.png?text=CO"
  },
  {
    name: "Dede Ayitey",
    phone: "020 888 9900",
    address: "101 Neem Rd, Cape Coast",
    gestationalAge: "30 weeks",
    status: "Active",
    avatar: "https://placehold.co/40x40.png?text=DA"
  },
  {
    name: "Efe Amor",
    phone: "027 333 4455",
    address: "212 Mango Blvd, Tamale",
    gestationalAge: "25 weeks",
    status: "Active",
    avatar: "https://placehold.co/40x40.png?text=EA"
  },
];


export default function ClientsPage() {
  const [clients, setClients] = useState(initialClients);
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [viewClientOpen, setViewClientOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const [newClient, setNewClient] = useState({
    name: '',
    phone: '',
    address: '',
    gestationalAge: '',
    status: 'Active',
    avatar: 'https://placehold.co/40x40.png'
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setNewClient(prev => ({ ...prev, [id]: value }));
  }

  const handleAddClient = () => {
    if (newClient.name && newClient.phone && newClient.address && newClient.gestationalAge) {
      const avatarText = newClient.name.split(' ').map(n => n[0]).join('').toUpperCase();
      const newClientWithAvatar = { ...newClient, avatar: `https://placehold.co/40x40.png?text=${avatarText}` };
      setClients(prev => [...prev, newClientWithAvatar]);
      setNewClient({
        name: '',
        phone: '',
        address: '',
        gestationalAge: '',
        status: 'Active',
        avatar: 'https://placehold.co/40x40.png'
      });
      setOpen(false);
    }
  }

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editingClient) {
      const { id, value } = e.target;
      setEditingClient(prev => prev ? ({ ...prev, [id]: value }) : null);
    }
  }

  const handleUpdateClient = () => {
    if (editingClient) {
      setClients(prev => prev.map(client => client.phone === editingClient.phone ? editingClient : client));
      setEditOpen(false);
      setEditingClient(null);
    }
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
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1">
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Add Client
                  </span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add New Client</DialogTitle>
                  <DialogDescription>
                    Fill in the form below to add a new client to the system.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Name</Label>
                    <Input id="name" placeholder="e.g. Afi Mawuli" className="col-span-3" value={newClient.name} onChange={handleInputChange} />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="phone" className="text-right">Phone</Label>
                    <Input id="phone" placeholder="e.g. 024 123 4567" className="col-span-3" value={newClient.phone} onChange={handleInputChange} />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="address" className="text-right">Address</Label>
                    <Input id="address" placeholder="e.g. 123 Palm St, Accra" className="col-span-3" value={newClient.address} onChange={handleInputChange} />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="gestationalAge" className="text-right">Gest. Age</Label>
                    <Input id="gestationalAge" placeholder="e.g. 32 weeks" className="col-span-3" value={newClient.gestationalAge} onChange={handleInputChange} />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" onClick={handleAddClient}>Add Client</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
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
    <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle>Edit Client</DialogTitle>
                <DialogDescription>
                    Update the client's information below.
                </DialogDescription>
            </DialogHeader>
            {editingClient && (
                 <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">Name</Label>
                        <Input id="name" className="col-span-3" value={editingClient.name} onChange={handleEditInputChange} />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="phone" className="text-right">Phone</Label>
                        <Input id="phone" className="col-span-3" value={editingClient.phone} onChange={handleEditInputChange} disabled />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="address" className="text-right">Address</Label>
                        <Input id="address" className="col-span-3" value={editingClient.address} onChange={handleEditInputChange} />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="gestationalAge" className="text-right">Gest. Age</Label>
                        <Input id="gestationalAge" className="col-span-3" value={editingClient.gestationalAge} onChange={handleEditInputChange} />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="status" className="text-right">Status</Label>
                        <Select value={editingClient.status} onValueChange={(value) => setEditingClient(prev => prev ? ({ ...prev, status: value }) : null)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Active">Active</SelectItem>
                                <SelectItem value="Due">Due</SelectItem>
                                <SelectItem value="Overdue">Overdue</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            )}
            <DialogFooter>
                <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
                <Button type="submit" onClick={handleUpdateClient}>Save Changes</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>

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

    