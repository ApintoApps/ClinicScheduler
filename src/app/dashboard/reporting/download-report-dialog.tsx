
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface DownloadReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  suggestedFilename: string;
  onConfirm: (filename: string) => void;
}

export function DownloadReportDialog({
  open,
  onOpenChange,
  suggestedFilename,
  onConfirm,
}: DownloadReportDialogProps) {
  const [filename, setFilename] = useState(suggestedFilename);

  useEffect(() => {
    if (open) {
      setFilename(suggestedFilename);
    }
  }, [open, suggestedFilename]);

  const handleDownload = () => {
    if (filename.trim()) {
      onConfirm(filename.trim());
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Download Report</DialogTitle>
          <DialogDescription>
            Confirm the filename for your report. The file will be downloaded as a CSV.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="filename" className="text-right">
              Filename
            </Label>
            <div className="col-span-3 flex items-center gap-2">
                <Input
                id="filename"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="col-span-3"
                />
                <span>.csv</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleDownload}>Download</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
