import { useGetClients, useGetWorkflows } from '../../hooks/useQueries';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from '@tanstack/react-router';
import { Workflow as WorkflowIcon } from 'lucide-react';
import { WorkflowStatus } from '../../backend';
import type { Workflow } from '../../backend';

interface WorkflowsListProps {
  clientId: string;
}

export function WorkflowsList({ clientId }: WorkflowsListProps) {
  const { data: clients = [] } = useGetClients();
  
  // Call useGetWorkflows for each client at the top level
  const clientWorkflowsQueries = clients.map((client) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return { clientId: client.name, workflows: useGetWorkflows(client.name).data || [] };
  });

  // Also get workflows for the specific client if provided
  const { data: singleClientWorkflows = [] } = useGetWorkflows(
    clientId && clientId !== 'all' && clientId !== '' ? clientId : ''
  );

  // Aggregate workflows based on whether we're showing all or a specific client
  const displayWorkflows: Array<Workflow & { clientId: string }> = [];

  if (clientId === '' || clientId === 'all') {
    // Show all workflows from all clients
    clientWorkflowsQueries.forEach(({ clientId: cId, workflows }) => {
      workflows.forEach((workflow) => {
        displayWorkflows.push({ ...workflow, clientId: cId });
      });
    });
  } else {
    // Show workflows for specific client
    singleClientWorkflows.forEach((workflow) => {
      displayWorkflows.push({ ...workflow, clientId });
    });
  }

  if (displayWorkflows.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          No workflows found. Create one from a template to get started.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {displayWorkflows.map((workflow) => (
        <Link
          key={`${workflow.clientId}-${workflow.id}`}
          to="/workflows/$clientId/$workflowId"
          params={{ clientId: workflow.clientId, workflowId: workflow.id }}
        >
          <Card className="hover:shadow-medium transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <WorkflowIcon className="h-5 w-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="font-medium">{workflow.name}</p>
                    <p className="text-sm text-muted-foreground">{workflow.description}</p>
                    {(clientId === '' || clientId === 'all') && (
                      <p className="text-xs text-muted-foreground mt-1">Client: {workflow.clientId}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{workflow.category}</Badge>
                  <Badge
                    variant={
                      workflow.status === WorkflowStatus.active
                        ? 'default'
                        : workflow.status === WorkflowStatus.paused
                        ? 'secondary'
                        : 'outline'
                    }
                  >
                    {workflow.status}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
