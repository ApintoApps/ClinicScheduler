
'use client';

import { useState, useRef, useCallback } from "react";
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
import { FileUp, UploadCloud, Download } from "lucide-react";
import { CsvReviewDialog } from "./csv-review-dialog";
import { cn } from "@/lib/utils";
import { useClientManager } from "@/hooks/use-client-manager";

interface BulkAddClientsDialogProps {
  onClientsAdded: (clients: Client[], fileName: string, incompleteCount: number, importId: string) => void;
  onDialogClose: () => void;
}

export type IncompleteClient = Partial<Omit<Client, 'gestationalAge' | 'id' | 'clientStatusId'>> & { gestationalAge?: string | number, errors: string[], originalIndex: number };

const requiredHeaders = ['name', 'phone', 'address', 'gestationalAge'];

export function BulkAddClientsDialog({ onClientsAdded, onDialogClose }: BulkAddClientsDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [incompleteClients, setIncompleteClients] = useState<IncompleteClient[]>([]);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const { toast } = useToast();
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const { addClient } = useClientManager();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement | HTMLFormElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.type === "dragenter" || e.type === "dragover") {
          setDragActive(true);
      } else if (e.type === "dragleave") {
          setDragActive(false);
      }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          setFile(e.dataTransfer.files[0]);
      }
  };

  const onUploadClick = () => {
    inputRef.current?.click();
  }

  const handleDownloadTemplate = () => {
    const csvContent = requiredHeaders.join(',');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
      URL.revokeObjectURL(link.href);
    }
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'client_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const handleImport = () => {
    if (!file) {
      toast({
        title: "No file selected",
        description: "Please select a CSV file to import.",
        variant: "destructive",
      });
      return;
    }

    const currentFile = file;
    const importId = `import-${Date.now()}`;
    setIsParsing(true);

    Papa.parse<any>(currentFile, {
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

        const validClients: Client[] = [];
        const invalidClients: IncompleteClient[] = [];
        const { clientStatuses } = useClientManager();
        const activeStatusId = clientStatuses.find(cs => cs.name === 'Active')?.id;

        results.data.forEach((row, index) => {
            const errors: string[] = [];
            requiredHeaders.forEach(header => {
                const value = row[header as keyof typeof row];
                if (!value || String(value).trim() === '') {
                    errors.push(header);
                }
            });

            if (errors.length > 0 || !activeStatusId) {
                invalidClients.push({ ...row, errors, originalIndex: index });
            } else {
                validClients.push({
                    id: `client-${Date.now()}-${index}`,
                    name: row.name,
                    phone: row.phone,
                    address: row.address,
                    gestationalAge: parseInt(row.gestationalAge, 10),
                    clientStatusId: activeStatusId,
                    avatar: '', 
                    lastUpdatedAt: new Date().toISOString(),
                } as Client);
            }
        });

        onClientsAdded(validClients, currentFile.name, invalidClients.length, importId);

        if (invalidClients.length > 0) {
            localStorage.setItem(`incomplete-import-${importId}`, JSON.stringify(invalidClients));

            setIncompleteClients(invalidClients);
            setReviewDialogOpen(true);
            onDialogClose(); 
        } else {
            toast({
                title: "Import Successful",
                description: `${validClients.length} clients were imported.`,
                variant: 'success'
            });
            onDialogClose();
        }
        
        setIsParsing(false);
        setFile(null); // Reset file input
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

  const handleReviewComplete = useCallback((newlyValidClients: Client[]) => {
      newlyValidClients.forEach(client => addClient(client));
      setReviewDialogOpen(false);

      if (newlyValidClients.length > 0) {
        toast({
            title: "Clients Added",
            description: `${newlyValidClients.length} clients were added after review.`,
            variant: 'success'
        });
      }
  }, [addClient, toast]);

  return (
    <>
      <DialogContent className="sm:max-w-md" onDragEnter={handleDrag}>
        <DialogHeader>
          <DialogTitle>Import Clients from CSV</DialogTitle>
          <DialogDescription>
            Upload a CSV file to add multiple clients at once. Valid rows will be imported, and you'll be able to review invalid ones.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Alert>
              <FileUp className="h-4 w-4"/>
              <AlertTitle>CSV Format Guide</AlertTitle>
              <AlertDescription>
                  Ensure your CSV has the headers: <strong>name, phone, address, gestationalAge</strong>.
                  <Button variant="link" className="p-0 h-auto ml-2 font-semibold" onClick={handleDownloadTemplate}>
                    <Download className="h-3 w-3 mr-1" />
                    Download Template
                  </Button>
              </AlertDescription>
          </Alert>
          <form id="form-file-upload" onDragEnter={handleDrag} onSubmit={(e) => e.preventDefault()}>
            <Label htmlFor="input-file-upload" className={cn("block relative h-48 w-full border-2 border-dashed rounded-lg cursor-pointer", dragActive ? "border-primary bg-primary/10" : "border-border")}>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <UploadCloud className={cn("h-12 w-12", dragActive ? "text-primary": "text-muted-foreground")} />
                  <p className="font-semibold text-center text-muted-foreground mt-2">
                    {file ? file.name : <>Drag & drop your file here or <span className="text-primary underline">click to upload</span></>}
                  </p>
                  {file && <Button size="sm" variant="outline" className="mt-4" onClick={(e) => { e.preventDefault(); setFile(null); }}>Clear</Button>}
              </div>
              <Input ref={inputRef} id="input-file-upload" type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
            </Label>
            {dragActive && <div className="absolute inset-0" onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}></div>}
          </form>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onDialogClose}>Cancel</Button>
          <Button onClick={handleImport} disabled={isParsing || !file}>
            {isParsing ? "Importing..." : "Import Clients"}
          </Button>
        </DialogFooter>
      </DialogContent>
      {reviewDialogOpen && (
          <CsvReviewDialog
            incompleteClients={incompleteClients}
            onOpenChange={setReviewDialogOpen}
            onReviewComplete={handleReviewComplete}
            onDialogClose={() => setReviewDialogOpen(false)}
          />
      )}
    </>
  );
}
