
'use client';

import { useState } from "react";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Client } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FileUp } from "lucide-react";

interface BulkAddClientsDialogProps {
  onClientsAdded: (clients: Client[]) => void;
  onDialogClose: () => void;
}

const requiredHeaders = ['name', 'phone', 'address', 'gestationalAge'];

export function BulkAddClientsDialog({ onClientsAdded, onDialogClose }: BulkAddClientsDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleImport = () => {
    if (!file) {
      toast({
        title: "No file selected",
        description: "Please select a CSV file to import.",
        variant: "destructive",
      });
      return;
    }

    setIsParsing(true);
    Papa.parse<Omit<Client, 'avatar' | 'status'>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const fileHeaders = results.meta.fields;
        const missingHeaders = requiredHeaders.filter(h => !fileHeaders?.includes(h));

        if (missingHeaders.length > 0) {
            toast({
                title: "Invalid CSV format",
                description: `The following required columns are missing: ${missingHeaders.join(', ')}`,
                variant: "destructive",
            });
            setIsParsing(false);
            return;
        }

        const newClients = results.data.map(row => ({
          ...row,
          status: 'Active',
          avatar: '', // Will be generated in the parent component
        }));
        
        onClientsAdded(newClients as Client[]);
        setIsParsing(false);
      },
      error: (error) => {
        toast({
            title: "Failed to parse CSV",
            description: error.message,
            variant: "destructive",
        });
        setIsParsing(false);
      },
    });
  };

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Import Clients from CSV</DialogTitle>
        <DialogDescription>
          Upload a CSV file to add multiple clients at once.
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <Alert>
            <FileUp className="h-4 w-4"/>
            <AlertTitle>CSV Format Guide</AlertTitle>
            <AlertDescription>
                Ensure your CSV has the headers: <strong>name, phone, address, gestationalAge</strong>.
                The `status` will default to "Active".
            </AlertDescription>
        </Alert>
        <div className="grid gap-2">
            <Label htmlFor="csv-file">CSV File</Label>
            <Input id="csv-file" type="file" accept=".csv" onChange={handleFileChange} />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onDialogClose}>Cancel</Button>
        <Button onClick={handleImport} disabled={isParsing || !file}>
          {isParsing ? "Importing..." : "Import Clients"}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
