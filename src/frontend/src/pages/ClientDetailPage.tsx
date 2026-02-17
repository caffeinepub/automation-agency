import { useParams, useNavigate, Link } from '@tanstack/react-router';
import { useGetClient, useGetWorkflows, useUpdateClient, useDeleteClient } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ArrowLeft, Edit, Trash2, Plus, Workflow as WorkflowIcon } from 'lucide-react';
import { ClientForm } from '../components/clients/ClientForm';
import { useState } from 'react';
import { toast } from 'sonner';
import { WorkflowStatus } from '../backend';
import type { Client } from '../backend';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';

export function ClientDetailPage() {
  const { clientId } = useParams({ from: '/app/clients/$clientId' });
  const navigate = useNavigate();
  const { data: client, isLoading } = useGetClient(clientId);
  const { data: workflows = [] } = useGetWorkflows(clientId);
  const updateClient = useUpdateClient();
  const deleteClient = useDeleteClient();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleUpdateClient = async (updatedClient: Client) => {
    try {
      await updateClient.mutateAsync({ clientId, client: updatedClient });
      toast.success('Client updated successfully');
      setIsEditDialogOpen(false);
    } catch (error) {
      toast.error('Failed to update client');
      console.error(error);
    }
  };

  const handleDeleteClient = async () => {
    try {
      await deleteClient.mutateAsync(clientId);
      toast.success('Client deleted successfully');
      navigate({ to: '/clients' });
    } catch (error) {
      toast.error('Failed to delete client');
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-muted-foreground">Loading client...</div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-muted-foreground">Client not found</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/clients' })}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-foreground">{client.name}</h1>
          <p className="text-muted-foreground mt-1">Client details and workflows</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Edit Client</DialogTitle>
              </DialogHeader>
              <ClientForm
                initialData={client}
                onSubmit={handleUpdateClient}
                isSubmitting={updateClient.isPending}
              />
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={() => setIsDeleteDialogOpen(true)}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Client Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Name</p>
              <p className="text-base">{client.name}</p>
            </div>
            {client.contactEmail && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Contact Email</p>
                <p className="text-base">{client.contactEmail}</p>
              </div>
            )}
            {client.notes && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                <p className="text-base">{client.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Workflows</p>
              <p className="text-2xl font-bold">{workflows.length}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Workflows</p>
              <p className="text-2xl font-bold">
                {workflows.filter((w) => w.status === WorkflowStatus.active).length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Workflows</CardTitle>
          <Link to="/templates" search={{ clientId }}>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Workflow
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {workflows.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No workflows yet. Create one from a template to get started.
            </div>
          ) : (
            <div className="space-y-3">
              {workflows.map((workflow) => (
                <Link
                  key={workflow.id}
                  to="/workflows/$clientId/$workflowId"
                  params={{ clientId, workflowId: workflow.id }}
                  className="block"
                >
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <WorkflowIcon className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{workflow.name}</p>
                        <p className="text-sm text-muted-foreground">{workflow.description}</p>
                      </div>
                    </div>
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
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Client</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{client.name}"? This will also delete all associated workflows and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteClient}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
