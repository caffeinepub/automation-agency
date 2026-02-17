import { useState } from 'react';
import { useGetClients, useGetWorkflows } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RunsList } from '../components/runs/RunsList';
import { useGetWorkflowRuns } from '../hooks/useQueries';

export function RunsPage() {
  const { data: clients = [] } = useGetClients();
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>('');

  const { data: workflows = [] } = useGetWorkflows(selectedClientId);
  const { data: runs = [] } = useGetWorkflowRuns(selectedWorkflowId);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Runs & Logs</h1>
        <p className="text-muted-foreground mt-1">View execution history for your workflows</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter Runs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Client</label>
              <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.name} value={client.name}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Workflow</label>
              <Select
                value={selectedWorkflowId}
                onValueChange={setSelectedWorkflowId}
                disabled={!selectedClientId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a workflow" />
                </SelectTrigger>
                <SelectContent>
                  {workflows.map((workflow) => (
                    <SelectItem key={workflow.id} value={workflow.id}>
                      {workflow.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {!selectedWorkflowId ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Select a client and workflow to view run logs
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Run History</CardTitle>
          </CardHeader>
          <CardContent>
            <RunsList runs={runs} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
