import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetWorkflow, useUpdateWorkflow, useDeleteWorkflow, useGetWorkflowRuns } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Trash2, Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { WorkflowForm } from '../components/workflows/WorkflowForm';
import { RunEntryForm } from '../components/runs/RunEntryForm';
import { RunsList } from '../components/runs/RunsList';
import { useState } from 'react';
import { toast } from 'sonner';
import type { Workflow } from '../backend';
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

export function WorkflowDetailPage() {
  const { clientId, workflowId } = useParams({ from: '/app/workflows/$clientId/$workflowId' });
  const navigate = useNavigate();
  const { data: workflow, isLoading } = useGetWorkflow(clientId, workflowId);
  const { data: runs = [] } = useGetWorkflowRuns(workflowId);
  const updateWorkflow = useUpdateWorkflow();
  const deleteWorkflow = useDeleteWorkflow();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isRunDialogOpen, setIsRunDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleUpdateWorkflow = async (updatedWorkflow: Workflow) => {
    try {
      await updateWorkflow.mutateAsync({ clientId, workflowId, workflow: updatedWorkflow });
      toast.success('Workflow updated successfully');
      setIsEditDialogOpen(false);
    } catch (error) {
      toast.error('Failed to update workflow');
      console.error(error);
    }
  };

  const handleDeleteWorkflow = async () => {
    try {
      await deleteWorkflow.mutateAsync({ clientId, workflowId });
      toast.success('Workflow deleted successfully');
      navigate({ to: '/clients/$clientId', params: { clientId } });
    } catch (error) {
      toast.error('Failed to delete workflow');
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-muted-foreground">Loading workflow...</div>
      </div>
    );
  }

  if (!workflow) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-muted-foreground">Workflow not found</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/clients/$clientId', params: { clientId } })}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-foreground">{workflow.name}</h1>
            <Badge
              variant={
                workflow.status === 'active'
                  ? 'default'
                  : workflow.status === 'paused'
                  ? 'secondary'
                  : 'outline'
              }
            >
              {workflow.status}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">{workflow.description}</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isRunDialogOpen} onOpenChange={setIsRunDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Play className="mr-2 h-4 w-4" />
                Log Run
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Log Workflow Run</DialogTitle>
              </DialogHeader>
              <RunEntryForm workflowId={workflowId} onSuccess={() => setIsRunDialogOpen(false)} />
            </DialogContent>
          </Dialog>
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Workflow</DialogTitle>
              </DialogHeader>
              <WorkflowForm
                initialData={workflow}
                onSubmit={handleUpdateWorkflow}
                isSubmitting={updateWorkflow.isPending}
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
            <CardTitle>Workflow Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Category</p>
              <p className="text-base capitalize">{workflow.category.replace(/([A-Z])/g, ' $1').trim()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Integration Type</p>
              <p className="text-base capitalize">{workflow.integrationType}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Status</p>
              <p className="text-base capitalize">{workflow.status}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Integration Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            {workflow.integrationConfig ? (
              <pre className="text-sm bg-muted p-3 rounded-md overflow-x-auto whitespace-pre-wrap">
                {workflow.integrationConfig}
              </pre>
            ) : (
              <p className="text-sm text-muted-foreground">No configuration set</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Run History ({runs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <RunsList runs={runs} />
        </CardContent>
      </Card>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Workflow</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{workflow.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteWorkflow}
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
