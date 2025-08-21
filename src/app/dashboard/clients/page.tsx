
import { MoreHorizontal, PlusCircle, Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Image from "next/image"

const clients = [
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
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle>Clients</CardTitle>
            <CardDescription>Manage your clients and their information.</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search clients..." className="pl-8 w-48" />
            </div>
            <Dialog>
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
                    <Input id="name" placeholder="e.g. Afi Mawuli" className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="phone" className="text-right">Phone</Label>
                    <Input id="phone" placeholder="e.g. 024 123 4567" className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="address" className="text-right">Address</Label>
                    <Input id="address" placeholder="e.g. 123 Palm St, Accra" className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="gestational-age" className="text-right">Gestational Age</Label>
                    <Input id="gestational-age" placeholder="e.g. 32 weeks" className="col-span-3" />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline">Cancel</Button>
                  <Button type="submit">Add Client</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Phone</TableHead>
              <TableHead className="hidden md:table-cell">Address</TableHead>
              <TableHead className="hidden md:table-cell">Gestational Age</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.name}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <Image src={client.avatar} alt={client.name} width={40} height={40} className="rounded-full" data-ai-hint="woman portrait" />
                    {client.name}
                  </div>
                </TableCell>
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
                <TableCell className="hidden md:table-cell">{client.phone}</TableCell>
                <TableCell className="hidden md:table-cell">{client.address}</TableCell>
                <TableCell className="hidden md:table-cell">{client.gestationalAge}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>View Appointments</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter>
        <div className="text-xs text-muted-foreground">
          Showing <strong>1-5</strong> of <strong>{clients.length}</strong> clients
        </div>
      </CardFooter>
    </Card>
  )
}
