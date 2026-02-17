import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { WebhookConfigFields } from './integration/WebhookConfigFields';
import { CustomScriptConfigFields } from './integration/CustomScriptConfigFields';
import { IntegrationConfigHelp } from './integration/IntegrationConfigHelp';
import { WorkflowCategory, WorkflowStatus, IntegrationType } from '../../backend';
import type { Workflow } from '../../backend';

interface WorkflowFormProps {
  initialData?: Workflow;
  onSubmit: (workflow: Workflow) => void;
  isSubmitting: boolean;
}

export function WorkflowForm({ initialData, onSubmit, isSubmitting }: WorkflowFormProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [category, setCategory] = useState<WorkflowCategory>(initialData?.category || WorkflowCategory.emailAutomation);
  const [status, setStatus] = useState<WorkflowStatus>(initialData?.status || WorkflowStatus.draft);
  const [integrationType, setIntegrationType] = useState<IntegrationType>(
    initialData?.integrationType || IntegrationType.webhook
  );
  const [integrationConfig, setIntegrationConfig] = useState(initialData?.integrationConfig || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      id: initialData?.id || `workflow-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      category,
      status,
      integrationType,
      integrationConfig,
      createdAt: initialData?.createdAt || BigInt(Date.now() * 1000000),
      updatedAt: BigInt(Date.now() * 1000000)
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">
          Workflow Name <span className="text-destructive">*</span>
        </Label>
        <Input
          id="name"
          placeholder="Email Welcome Sequence"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Describe what this workflow does..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">
            Category <span className="text-destructive">*</span>
          </Label>
          <Select value={category} onValueChange={(v) => setCategory(v as WorkflowCategory)}>
            <SelectTrigger id="category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={WorkflowCategory.emailAutomation}>Email Automation</SelectItem>
              <SelectItem value={WorkflowCategory.invoicingAutomation}>Invoicing Automation</SelectItem>
              <SelectItem value={WorkflowCategory.leadGenerationAutomation}>Lead Generation</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as WorkflowStatus)}>
            <SelectTrigger id="status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={WorkflowStatus.draft}>Draft</SelectItem>
              <SelectItem value={WorkflowStatus.active}>Active</SelectItem>
              <SelectItem value={WorkflowStatus.paused}>Paused</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="integrationType">
          Integration Type <span className="text-destructive">*</span>
        </Label>
        <Select value={integrationType} onValueChange={(v) => setIntegrationType(v as IntegrationType)}>
          <SelectTrigger id="integrationType">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={IntegrationType.webhook}>Webhook</SelectItem>
            <SelectItem value={IntegrationType.customScript}>Custom Script</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <IntegrationConfigHelp />

      {integrationType === IntegrationType.webhook ? (
        <WebhookConfigFields value={integrationConfig} onChange={setIntegrationConfig} />
      ) : (
        <CustomScriptConfigFields value={integrationConfig} onChange={setIntegrationConfig} />
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting || !name.trim()}>
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          initialData ? 'Update Workflow' : 'Create Workflow'
        )}
      </Button>
    </form>
  );
}
