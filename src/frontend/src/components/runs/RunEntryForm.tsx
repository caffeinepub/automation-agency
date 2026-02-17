import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { useCreateWorkflowRun } from '../../hooks/useQueries';
import { toast } from 'sonner';
import { RunStatus } from '../../backend';

interface RunEntryFormProps {
  workflowId: string;
  onSuccess: () => void;
}

export function RunEntryForm({ workflowId, onSuccess }: RunEntryFormProps) {
  const [status, setStatus] = useState<RunStatus>(RunStatus.success);
  const [notes, setNotes] = useState('');
  const [output, setOutput] = useState('');
  const createRun = useCreateWorkflowRun();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const now = BigInt(Date.now() * 1000000);

    try {
      await createRun.mutateAsync({
        workflowId,
        run: {
          id: `run-${Date.now()}`,
          workflowId,
          startTime: now,
          endTime: now,
          status,
          notes: notes.trim(),
          output: output.trim()
        }
      });
      toast.success('Run logged successfully');
      onSuccess();
    } catch (error) {
      toast.error('Failed to log run');
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="status">
          Status <span className="text-destructive">*</span>
        </Label>
        <Select value={status} onValueChange={(v) => setStatus(v as RunStatus)}>
          <SelectTrigger id="status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={RunStatus.success}>Success</SelectItem>
            <SelectItem value={RunStatus.failed}>Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          placeholder="Add any notes about this run..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="output">Output (optional)</Label>
        <Textarea
          id="output"
          placeholder="Execution output or logs..."
          value={output}
          onChange={(e) => setOutput(e.target.value)}
          rows={4}
          className="font-mono text-sm"
        />
      </div>

      <Button type="submit" className="w-full" disabled={createRun.isPending}>
        {createRun.isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Logging Run...
          </>
        ) : (
          'Log Run'
        )}
      </Button>
    </form>
  );
}
