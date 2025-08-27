
'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import type { Client, ClientStatus } from '@/lib/data';
import { getClientStatusBadgeClass, calculateCurrentGestationalAge } from '@/lib/utils';
import { format } from 'date-fns';

type EnrichedClient = Client & {
    status: ClientStatus | undefined;
}

interface ClientDetailsDialogProps {
  client: EnrichedClient | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ClientDetailsDialog({ client, open, onOpenChange }: ClientDetailsDialogProps) {
    if (!client) return null;

    const currentGestationalAge = calculateCurrentGestationalAge(client.gestationalAge, client.lastUpdatedGestAgeAt);
    const baseGestationalAge = `${client.gestationalAge} weeks`;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Client Details</DialogTitle>
                    <DialogDescription>
                        Full information for {client.name}.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="flex items-center gap-4">
                        <Image src={client.avatar} alt={client.name} width={80} height={80} className="rounded-full" data-ai-hint="woman portrait" />
                        <div>
                            <h3 className="text-lg font-bold">{client.name}</h3>
                            <p className="text-sm text-muted-foreground">{client.phone}</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <p><strong>Status:</strong> <Badge variant="outline" className={getClientStatusBadgeClass(client.status?.name)}>
                            {client.status?.name}
                        </Badge>
                        </p>
                        <p><strong>Address:</strong> {client.address}</p>
                        <p><strong>Current Gest. Age:</strong> {currentGestationalAge}</p>
                        <p className="text-xs text-muted-foreground">Based on {baseGestationalAge} recorded on {format(new Date(client.lastUpdatedGestAgeAt), 'PPP')}</p>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
