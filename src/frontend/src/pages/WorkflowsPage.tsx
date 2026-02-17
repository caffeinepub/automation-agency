import { useState } from 'react';
import { useGetClients } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { WorkflowsList } from '../components/workflows/WorkflowsList';

export function WorkflowsPage() {
  const { data: clients = [], isLoading } = useGetClients();
  const [selectedClientId, setSelectedClientId] = useState<string>('');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Workflows</h1>
          <p className="text-muted-foreground mt-1">Manage automation workflows for your clients</p>
        </div>
        <Link to="/templates">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Workflow
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter by Client</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedClientId} onValueChange={setSelectedClientId}>
            <SelectTrigger className="w-full max-w-sm">
              <SelectValue placeholder="Select a client" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Clients</SelectItem>
              {clients.map((client) => (
                <SelectItem key={client.name} value={client.name}>
                  {client.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading workflows...</div>
      ) : !selectedClientId ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Select a client to view their workflows
          </CardContent>
        </Card>
      ) : (
        <WorkflowsList clientId={selectedClientId === 'all' ? '' : selectedClientId} />
      )}
    </div>
  );
}
