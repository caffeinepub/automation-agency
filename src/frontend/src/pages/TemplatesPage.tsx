import { useNavigate, useSearch } from '@tanstack/react-router';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Mail, FileText, Users, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { workflowTemplates } from '../data/workflowTemplates';
import { WorkflowForm } from '../components/workflows/WorkflowForm';
import { useGetClients, useCreateWorkflow } from '../hooks/useQueries';
import { toast } from 'sonner';
import { WorkflowCategory, WorkflowStatus } from '../backend';
import type { Workflow } from '../backend';

export function TemplatesPage() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { clientId?: string };
  const { data: clients = [] } = useGetClients();
  const createWorkflow = useCreateWorkflow();
  const [selectedTemplate, setSelectedTemplate] = useState<typeof workflowTemplates[0] | null>(null);
  const [selectedClientId, setSelectedClientId] = useState(search.clientId || '');

  const handleSelectTemplate = (template: typeof workflowTemplates[0]) => {
    setSelectedTemplate(template);
  };

  const handleCreateWorkflow = async (workflow: Workflow) => {
    if (!selectedClientId) {
      toast.error('Please select a client');
      return;
    }

    try {
      await createWorkflow.mutateAsync({ clientId: selectedClientId, workflow });
      toast.success('Workflow created successfully');
      setSelectedTemplate(null);
      navigate({ to: '/clients/$clientId', params: { clientId: selectedClientId } });
    } catch (error) {
      toast.error('Failed to create workflow');
      console.error(error);
    }
  };

  const templateIcons = {
    [WorkflowCategory.emailAutomation]: Mail,
    [WorkflowCategory.invoicingAutomation]: FileText,
    [WorkflowCategory.leadGenerationAutomation]: Users
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Workflow Templates</h1>
        <p className="text-muted-foreground mt-1">
          Choose a template to quickly set up common automation workflows
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {workflowTemplates.map((template) => {
          const Icon = templateIcons[template.category];
          return (
            <Card key={template.id} className="hover:shadow-medium transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <CardTitle>{template.name}</CardTitle>
                <CardDescription>{template.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => handleSelectTemplate(template)} className="w-full">
                  Use Template
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Workflow from Template</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="client-select">
                Select Client <span className="text-destructive">*</span>
              </Label>
              <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                <SelectTrigger id="client-select">
                  <SelectValue placeholder="Choose a client" />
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
            {selectedTemplate && (
              <WorkflowForm
                initialData={{
                  id: `workflow-${Date.now()}`,
                  name: selectedTemplate.name,
                  description: selectedTemplate.description,
                  category: selectedTemplate.category,
                  status: WorkflowStatus.draft,
                  integrationType: selectedTemplate.integrationType,
                  integrationConfig: selectedTemplate.integrationConfig,
                  createdAt: BigInt(0),
                  updatedAt: BigInt(0)
                }}
                onSubmit={handleCreateWorkflow}
                isSubmitting={createWorkflow.isPending}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
