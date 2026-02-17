import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import { RunStatus } from '../../backend';
import type { RunEntry } from '../../backend';

interface RunsListProps {
  runs: RunEntry[];
}

export function RunsList({ runs }: RunsListProps) {
  if (runs.length === 0) {
    return <div className="text-center py-8 text-muted-foreground">No runs recorded yet</div>;
  }

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString();
  };

  const formatDuration = (start: bigint, end?: bigint) => {
    if (!end) return 'In progress';
    const duration = Number(end - start) / 1000000000;
    return `${duration.toFixed(2)}s`;
  };

  return (
    <div className="space-y-3">
      {runs.map((run) => (
        <Card key={run.id}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1">
                {run.status === RunStatus.success ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
                )}
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={run.status === RunStatus.success ? 'default' : 'destructive'}>
                      {run.status}
                    </Badge>
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDuration(run.startTime, run.endTime)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{formatDate(run.startTime)}</p>
                  {run.notes && <p className="text-sm">{run.notes}</p>}
                  {run.output && (
                    <pre className="text-xs bg-muted p-2 rounded mt-2 overflow-x-auto">
                      {run.output}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
