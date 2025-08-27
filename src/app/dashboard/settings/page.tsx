
'use client';

import { useState } from "react";
import Link from 'next/link';
import {
  MoreHorizontal,
  PlusCircle,
  Palette,
  Clock,
  Trash2
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent
} from "@/components/ui/dropdown-menu"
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { type User } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { useSettingsManager, allTimeSlots, type AppointmentType } from "@/hooks/use-settings-manager";
import { useUserManager } from "@/hooks/use-user-manager";
import { AddUserDialog } from "./add-user-dialog";
import { ChangePasswordDialog } from "./change-password-dialog";


type ClientStatus = {
    name: string;
    color: string;
};

const initialClientStatuses: ClientStatus[] = [
    { name: 'Active', color: 'bg-green-100 text-green-800' },
    { name: 'Transferred', color: 'bg-yellow-100 text-yellow-800' },
    { name: 'Inactive', color: 'bg-red-100 text-red-800' },
];

const statusColorClasses = [
    'bg-gray-100 text-gray-800',
    'bg-blue-100 text-blue-800',
    'bg-indigo-100 text-indigo-800',
    'bg-purple-100 text-purple-800',
    'bg-pink-100 text-pink-800',
    'bg-teal-100 text-teal-800',
];


export default function SettingsPage() {
  const { toast } = useToast();
  const { settings, setSettings } = useSettingsManager();
  const { users, addUser, updateUser, deleteUser, changePassword } = useUserManager();

  const [addTypeDialogOpen, setAddTypeDialogOpen] = useState(false);
  const [addUserDialogOpen, setAddUserDialogOpen] = useState(false);
  
  const [newAppointmentType, setNewAppointmentType] = useState({ name: '', duration: '' });
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [clearCacheConfirmOpen, setClearCacheConfirmOpen] = useState(false);

  const [clientStatuses, setClientStatuses] = useState(initialClientStatuses);
  const [addStatusDialogOpen, setAddStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState({ name: '', color: statusColorClasses[0] });

  const [editingType, setEditingType] = useState<AppointmentType | null>(null);
  const [originalTypeName, setOriginalTypeName] = useState<string | null>(null);
  const [editTypeDialogOpen, setEditTypeDialogOpen] = useState(false);
  const [typeToDelete, setTypeToDelete] = useState<AppointmentType | null>(null);
  const [deleteTypeConfirmOpen, setDeleteTypeConfirmOpen] = useState(false);

  const [editingStatus, setEditingStatus] = useState<ClientStatus | null>(null);
  const [originalStatusName, setOriginalStatusName] = useState<string | null>(null);
  const [editStatusDialogOpen, setEditStatusDialogOpen] = useState(false);

  const [passwordChangeUser, setPasswordChangeUser] = useState<User | null>(null);
  const [passwordChangeDialogOpen, setPasswordChangeDialogOpen] = useState(false);

  // In a real application, you would get the current user from your auth context.
  const currentUser = { email: "jakjoejoe@gmail.com", role: "Admin" };

  const handleSchedulingLimitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setSettings(prev => ({ 
        ...prev, 
        schedulingLimits: { ...prev.schedulingLimits, [id]: parseInt(value) || 0 }
    }));
  }

  const handleSaveSchedulingLimits = () => {
    toast({
        title: "Settings Saved",
        description: "Scheduling limits have been updated.",
        variant: 'success',
    });
  }

  const handleUserStatusChange = (userEmail: string, status: 'Approved' | 'Pending') => {
    const userToUpdate = users.find(u => u.email === userEmail);
    if(userToUpdate) {
        // This is a placeholder for a real API call
        const { userStatusId, ...rest } = userToUpdate;
        const newStatus = status === 'Approved' ? 'us-1' : 'us-2';
        updateUser({ ...rest, userStatusId: newStatus });
    }
  };

  const handleUserRoleChange = (userEmail: string, role: 'Admin' | 'Staff') => {
    const userToUpdate = users.find(u => u.email === userEmail);
    if (userToUpdate) {
      updateUser({ ...userToUpdate, role });
    }
  };
  
  const handleAddNewType = () => {
    if (!newAppointmentType.name || !newAppointmentType.duration) {
      toast({
        title: "Missing Information",
        description: "Please provide a name and duration for the appointment type.",
        variant: "destructive"
      });
      return;
    }
    if (!/^\d+$/.test(newAppointmentType.duration)) {
        toast({
            title: "Invalid Duration",
            description: "Duration must be a number.",
            variant: "destructive"
        });
        return;
    }
    const newType: AppointmentType = {
        id: `at-${Date.now()}`,
        name: newAppointmentType.name,
        duration: `${newAppointmentType.duration} mins`
    };
    setSettings(prev => ({ ...prev, appointmentTypes: [...(prev.appointmentTypes || []), newType] }));
    setNewAppointmentType({ name: '', duration: '' });
    setAddTypeDialogOpen(false);
    toast({
        title: "Appointment Type Added",
        description: `"${newAppointmentType.name}" has been added.`,
        variant: 'success',
    });
  }

  const openDeleteDialog = (user: User) => {
    setUserToDelete(user);
    setDeleteConfirmOpen(true);
  }

  const handleDeleteUser = () => {
    if (userToDelete) {
        deleteUser(userToDelete.email);
        setDeleteConfirmOpen(false);
        setUserToDelete(null);
    }
  }

  const handleAddNewStatus = () => {
      if (newStatus.name && newStatus.color) {
          setClientStatuses(prev => [...prev, newStatus]);
          setNewStatus({ name: '', color: statusColorClasses[0] });
          setAddStatusDialogOpen(false);
          toast({
              title: "Client Status Added",
              description: `"${newStatus.name}" has been added.`,
              variant: 'success',
          });
      }
  }

  const handleOpenEditTypeDialog = (type: AppointmentType) => {
      setEditingType({ ...type });
      setOriginalTypeName(type.name);
      setEditTypeDialogOpen(true);
  }

  const handleUpdateType = () => {
      if (editingType && originalTypeName) {
          setSettings(prev => ({
              ...prev,
              appointmentTypes: (prev.appointmentTypes || []).map(t => t.name === originalTypeName ? editingType : t)
          }));
          setEditTypeDialogOpen(false);
          setEditingType(null);
          setOriginalTypeName(null);
          toast({
              title: "Appointment Type Updated",
              description: `"${editingType.name}" has been updated.`,
              variant: 'success'
          });
      }
  }
  
  const handleOpenDeleteTypeDialog = (type: AppointmentType) => {
      setTypeToDelete(type);
      setDeleteTypeConfirmOpen(true);
  }

  const handleDeleteType = () => {
      if (typeToDelete) {
          setSettings(prev => ({
              ...prev,
              appointmentTypes: (prev.appointmentTypes || []).filter(t => t.name !== typeToDelete.name)
          }));
          setDeleteTypeConfirmOpen(false);
          setTypeToDelete(null);
          toast({
              title: "Appointment Type Deleted",
              description: `"${typeToDelete.name}" has been deleted.`,
              variant: "destructive"
          });
      }
  }

  const handleTimeSlotToggle = (slot: string) => {
    setSettings(prev => ({
        ...prev,
        availableTimeSlots: {
            ...prev.availableTimeSlots,
            [slot]: !prev.availableTimeSlots[slot]
        }
    }));
  };

  const handleSaveAvailableHours = () => {
    toast({
        title: "Settings Saved",
        description: "Available hours have been updated.",
        variant: "success",
    });
};

  const handleUserAdded = (newUser: Omit<User, 'id' | 'joined' | 'userStatusId'>) => {
      addUser(newUser);
      setAddUserDialogOpen(false);
  }

  const handleOpenEditStatusDialog = (status: ClientStatus) => {
    setEditingStatus({ ...status });
    setOriginalStatusName(status.name);
    setEditStatusDialogOpen(true);
  };

  const handleUpdateStatus = () => {
      if (editingStatus && originalStatusName) {
          setClientStatuses(prev => 
              prev.map(s => s.name === originalStatusName ? editingStatus : s)
          );
          setEditStatusDialogOpen(false);
          setEditingStatus(null);
          setOriginalStatusName(null);
          toast({
              title: "Client Status Updated",
              description: `"${editingStatus.name}" has been updated.`,
              variant: 'success'
          });
      }
  };

  const openPasswordChangeDialog = (user: User) => {
    setPasswordChangeUser(user);
    setPasswordChangeDialogOpen(true);
  };

  const handleClearCache = () => {
    setClearCacheConfirmOpen(false);
    toast({
        title: "Clearing Cache...",
        description: "Please wait a moment.",
    });

    setTimeout(() => {
        const keysToRemove = [
            'allUsers', 'userStatuses',
            'allClients', 'clientStatuses',
            'allAppointments', 'appointmentStatuses',
            'appSettings', 'importLog'
        ];

        // Remove standard keys
        keysToRemove.forEach(key => localStorage.removeItem(key));
        
        // Remove wildcard keys for incomplete imports
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('incomplete-import-')) {
                localStorage.removeItem(key);
            }
        });

        toast({
            title: "Cache Cleared",
            description: "All application data has been removed. The page will now reload.",
            variant: "success",
        });

        setTimeout(() => window.location.reload(), 1500);
    }, 500);
  }

  return (
    <>
    <Card>
      <Tabs defaultValue="users" className="w-full">
        <CardHeader>
            <TabsList className="grid w-full grid-cols-1 sm:w-auto sm:grid-cols-4 h-auto">
                <TabsTrigger value="users" className="py-2.5 text-base">User Management</TabsTrigger>
                <TabsTrigger value="scheduling" className="py-2.5 text-base">Scheduling</TabsTrigger>
                <TabsTrigger value="client-status" className="py-2.5 text-base">Client Status</TabsTrigger>
                <TabsTrigger value="advanced" className="py-2.5 text-base">Advanced</TabsTrigger>
            </TabsList>
        </CardHeader>
        <TabsContent value="users">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Users</CardTitle>
                  <CardDescription>
                    Manage system users and their roles.
                  </CardDescription>
                </div>
                <Dialog open={addUserDialogOpen} onOpenChange={setAddUserDialogOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm" variant="outline" className="gap-1">
                            <PlusCircle className="h-4 w-4" />
                            Add New User
                        </Button>
                    </DialogTrigger>
                    <AddUserDialog onUserAdded={handleUserAdded} onDialogClose={() => setAddUserDialogOpen(false)} />
                </Dialog>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead className="hidden sm:table-cell">Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden md:table-cell">Joined Date</TableHead>
                      <TableHead>
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map(user => (
                    <TableRow key={user.email}>
                      <TableCell className="font-medium">
                        <div>{user.name}</div>
                        <div className="text-muted-foreground sm:hidden">{user.email}</div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">{user.email}</TableCell>
                      <TableCell>
                        <Badge variant={user.role === 'Admin' ? 'default' : 'secondary'}>{user.role}</Badge>
                      </TableCell>
                      <TableCell>
                         <Badge variant={user.userStatusId === 'us-1' ? 'outline' : 'destructive'}>{user.userStatusId === 'us-1' ? 'Approved' : 'Pending'}</Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{user.joined}</TableCell>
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
                               <DropdownMenuItem onSelect={() => openPasswordChangeDialog(user)}>
                                Change Password
                               </DropdownMenuItem>
                               <DropdownMenuSeparator />
                               <DropdownMenuSub>
                                  <DropdownMenuSubTrigger>Change Status</DropdownMenuSubTrigger>
                                  <DropdownMenuSubContent>
                                      <DropdownMenuItem onSelect={() => handleUserStatusChange(user.email, 'Approved')} disabled={user.email === currentUser.email}>Approved</DropdownMenuItem>
                                      <DropdownMenuItem onSelect={() => handleUserStatusChange(user.email, 'Pending')} disabled={user.email === currentUser.email}>Pending</DropdownMenuItem>
                                  </DropdownMenuSubContent>
                               </DropdownMenuSub>
                               <DropdownMenuSub>
                                    <DropdownMenuSubTrigger>Change Role</DropdownMenuSubTrigger>
                                    <DropdownMenuSubContent>
                                        <DropdownMenuItem onSelect={() => handleUserRoleChange(user.email, 'Admin')} disabled={user.email === currentUser.email}>Admin</DropdownMenuItem>
                                        <DropdownMenuItem onSelect={() => handleUserRoleChange(user.email, 'Staff')} disabled={user.email === currentUser.email}>Staff</DropdownMenuItem>
                                    </DropdownMenuSubContent>
                               </DropdownMenuSub>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                  className="text-destructive" 
                                  onSelect={() => openDeleteDialog(user)}
                                  disabled={user.email === currentUser.email}
                              >
                                  Delete User
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                      </TableCell>
                    </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="scheduling">
          <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Scheduling Limits</CardTitle>
                        <CardDescription>
                        Set the maximum number of appointments per day and hour.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="daily">Daily Limit</Label>
                                <Input id="daily" type="number" value={settings.schedulingLimits.daily} onChange={handleSchedulingLimitChange} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="hourly">Hourly Limit</Label>
                                <Input id="hourly" type="number" value={settings.schedulingLimits.hourly} onChange={handleSchedulingLimitChange} />
                            </div>
                        </form>
                    </CardContent>
                    <CardFooter>
                        <Button onClick={handleSaveSchedulingLimits}>Save Changes</Button>
                    </CardFooter>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Appointment Types</CardTitle>
                        <CardDescription>
                        Manage the types of appointments available for scheduling.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Type Name</TableHead>
                                    <TableHead>Duration</TableHead>
                                    <TableHead><span className="sr-only">Actions</span></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {(settings.appointmentTypes || []).map(type => (
                                <TableRow key={type.id}>
                                    <TableCell className="font-medium">{type.name}</TableCell>
                                    <TableCell>{type.duration}</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                          <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                          </DropdownMenuTrigger>
                                          <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem onSelect={() => handleOpenEditTypeDialog(type)}>Edit</DropdownMenuItem>
                                            <DropdownMenuItem onSelect={() => handleOpenDeleteTypeDialog(type)} className="text-destructive">Delete</DropdownMenuItem>
                                          </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                      </div>
                        <Dialog open={addTypeDialogOpen} onOpenChange={setAddTypeDialogOpen}>
                            <DialogTrigger asChild>
                                <Button size="sm" variant="outline" className="mt-4 gap-1">
                                    <PlusCircle className="h-3.5 w-3.5" />
                                    Add New Type
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add New Appointment Type</DialogTitle>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="type-name" className="text-right">Name</Label>
                                        <Input id="type-name" value={newAppointmentType.name} onChange={(e) => setNewAppointmentType(prev => ({ ...prev, name: e.target.value }))} className="col-span-3" />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="type-duration" className="text-right">Duration (mins)</Label>
                                        <Input id="type-duration" type="text" placeholder="e.g., 30" value={newAppointmentType.duration} onChange={(e) => setNewAppointmentType(prev => ({ ...prev, duration: e.target.value }))} className="col-span-3" />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setAddTypeDialogOpen(false)}>Cancel</Button>
                                    <Button onClick={handleAddNewType}>Add Type</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </CardContent>
                </Card>
          </div>
          <div className="mt-6">
            <Card>
                <CardHeader>
                    <CardTitle>Available Hours</CardTitle>
                    <CardDescription>
                        Toggle which time slots are available for booking appointments.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allTimeSlots.map(slot => (
                        <div key={slot} className="flex items-center justify-between p-3 border rounded-md">
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <Label htmlFor={slot} className="font-normal">{slot}</Label>
                            </div>
                            <Switch
                                id={slot}
                                checked={settings.availableTimeSlots[slot] ?? false}
                                onCheckedChange={() => handleTimeSlotToggle(slot)}
                            />
                        </div>
                    ))}
                </CardContent>
                <CardFooter>
                    <Button onClick={handleSaveAvailableHours}>Save Available Hours</Button>
                </CardFooter>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="client-status">
          <Card>
              <CardHeader>
                  <CardTitle>Client Statuses</CardTitle>
                  <CardDescription>
                  Manage the statuses that can be assigned to clients.
                  </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead>Status Name</TableHead>
                              <TableHead>Color Preview</TableHead>
                              <TableHead><span className="sr-only">Actions</span></TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {clientStatuses.map(status => (
                          <TableRow key={status.name}>
                              <TableCell className="font-medium">{status.name}</TableCell>
                              <TableCell>
                                  <Badge className={status.color}>{status.name}</Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                      <DropdownMenuItem onSelect={() => handleOpenEditStatusDialog(status)}>Edit Status</DropdownMenuItem>
                                      <DropdownMenuItem asChild>
                                        <Link href={`/dashboard/clients?status=${status.name}`}>View Clients</Link>
                                      </DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem className="text-destructive">Delete Status</DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                          </TableRow>
                          ))}
                      </TableBody>
                  </Table>
                </div>
                  <Dialog open={addStatusDialogOpen} onOpenChange={setAddStatusDialogOpen}>
                      <DialogTrigger asChild>
                          <Button size="sm" variant="outline" className="mt-4 gap-1">
                              <PlusCircle className="h-3.5 w-3.5" />
                              Add New Status
                          </Button>
                      </DialogTrigger>
                      <DialogContent>
                          <DialogHeader>
                              <DialogTitle>Add New Client Status</DialogTitle>
                          </DialogHeader>
                          <div className="grid gap-4 py-4">
                              <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="status-name" className="text-right">Name</Label>
                                  <Input id="status-name" value={newStatus.name} onChange={(e) => setNewStatus(prev => ({ ...prev, name: e.target.value }))} className="col-span-3" />
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="status-color" className="text-right">Color</Label>
                                  <div className="col-span-3 flex items-center gap-2">
                                    <Badge className={newStatus.color}>Preview</Badge>
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button variant="outline" size="icon"><Palette /></Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent>
                                        <DropdownMenuLabel>Select a color</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        {statusColorClasses.map(colorClass => (
                                            <DropdownMenuItem key={colorClass} onSelect={() => setNewStatus(prev => ({ ...prev, color: colorClass }))}>
                                                <div className="flex items-center gap-2">
                                                    <div className={cn("w-4 h-4 rounded-full", colorClass.split(' ')[0])} />
                                                    <span>{colorClass.split(' ')[0].replace('bg-', '').replace('-100','')}</span>
                                                </div>
                                            </DropdownMenuItem>
                                        ))}
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </div>
                              </div>
                          </div>
                          <DialogFooter>
                              <Button variant="outline" onClick={() => setAddStatusDialogOpen(false)}>Cancel</Button>
                              <Button onClick={handleAddNewStatus}>Add Status</Button>
                          </DialogFooter>
                      </DialogContent>
                  </Dialog>
              </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="advanced">
            <Card>
                <CardHeader>
                    <CardTitle>Advanced Settings</CardTitle>
                    <CardDescription>
                        Use these settings with caution.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="p-6 border border-destructive/50 rounded-lg">
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                            <div>
                                <h3 className="font-semibold text-base">Clear Local Cache</h3>
                                <p className="text-sm text-muted-foreground">
                                    This will permanently delete all application data from your browser, including users, clients, and appointments.
                                </p>
                            </div>
                            <Button variant="destructive" onClick={() => setClearCacheConfirmOpen(true)}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Clear All Application Data
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </Card>

    <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the user's account.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setUserToDelete(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteUser}>Delete</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>

    {/* Edit Appointment Type Dialog */}
    <Dialog open={editTypeDialogOpen} onOpenChange={setEditTypeDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Edit Appointment Type</DialogTitle>
            </DialogHeader>
            {editingType && (
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="edit-type-name" className="text-right">Name</Label>
                    <Input id="edit-type-name" value={editingType.name} onChange={(e) => setEditingType(prev => prev ? ({ ...prev, name: e.target.value }) : null)} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="edit-type-duration" className="text-right">Duration</Label>
                    <Input id="edit-type-duration" value={editingType.duration} onChange={(e) => setEditingType(prev => prev ? ({ ...prev, duration: e.target.value }) : null)} className="col-span-3" />
                </div>
            </div>
            )}
            <DialogFooter>
                <Button variant="outline" onClick={() => setEditTypeDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleUpdateType}>Save Changes</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>

    {/* Delete Appointment Type Confirmation */}
    <AlertDialog open={deleteTypeConfirmOpen} onOpenChange={setDeleteTypeConfirmOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This will permanently delete the appointment type.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setTypeToDelete(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteType}>Delete</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>

    {/* Edit Client Status Dialog */}
    <Dialog open={editStatusDialogOpen} onOpenChange={setEditStatusDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Edit Client Status</DialogTitle>
            </DialogHeader>
            {editingStatus && (
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-status-name" className="text-right">Name</Label>
                        <Input id="edit-status-name" value={editingStatus.name} onChange={(e) => setEditingStatus(prev => prev ? ({ ...prev, name: e.target.value }) : null)} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-status-color" className="text-right">Color</Label>
                        <div className="col-span-3 flex items-center gap-2">
                            <Badge className={editingStatus.color}>Preview</Badge>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" size="icon"><Palette /></Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuLabel>Select a color</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {statusColorClasses.map(colorClass => (
                                        <DropdownMenuItem key={colorClass} onSelect={() => setEditingStatus(prev => prev ? ({ ...prev, color: colorClass }) : null)}>
                                            <div className="flex items-center gap-2">
                                                <div className={cn("w-4 h-4 rounded-full", colorClass.split(' ')[0])} />
                                                <span>{colorClass.split(' ')[0].replace('bg-', '').replace('-100','')}</span>
                                            </div>
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </div>
            )}
            <DialogFooter>
                <Button variant="outline" onClick={() => setEditStatusDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleUpdateStatus}>Save Changes</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>

    <ChangePasswordDialog
        user={passwordChangeUser}
        currentUser={currentUser}
        open={passwordChangeDialogOpen}
        onOpenChange={setPasswordChangeDialogOpen}
        onChangePassword={changePassword}
    />
     <AlertDialog open={clearCacheConfirmOpen} onOpenChange={setClearCacheConfirmOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete all application data from your browser's local storage. This includes users, clients, appointments, and all settings.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setClearCacheConfirmOpen(false)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleClearCache} className="bg-destructive hover:bg-destructive/90">
                    Yes, Clear Everything
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  )
}
