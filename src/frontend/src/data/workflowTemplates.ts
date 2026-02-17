import { WorkflowCategory, IntegrationType } from '../backend';

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: WorkflowCategory;
  integrationType: IntegrationType;
  integrationConfig: string;
}

export const workflowTemplates: WorkflowTemplate[] = [
  {
    id: 'email-automation',
    name: 'Email Automation',
    description: 'Automate email sequences, welcome messages, and follow-ups',
    category: WorkflowCategory.emailAutomation,
    integrationType: IntegrationType.webhook,
    integrationConfig: JSON.stringify(
      {
        url: 'https://api.emailprovider.com/send',
        method: 'POST',
        headers: '{"Authorization": "Bearer YOUR_API_KEY", "Content-Type": "application/json"}',
        payload: '{"to": "{{email}}", "subject": "{{subject}}", "body": "{{body}}"}'
      },
      null,
      2
    )
  },
  {
    id: 'invoicing-automation',
    name: 'Invoicing Automation',
    description: 'Automatically generate and send invoices to clients',
    category: WorkflowCategory.invoicingAutomation,
    integrationType: IntegrationType.webhook,
    integrationConfig: JSON.stringify(
      {
        url: 'https://api.invoicing.com/create',
        method: 'POST',
        headers: '{"Authorization": "Bearer YOUR_API_KEY", "Content-Type": "application/json"}',
        payload:
          '{"client": "{{client_name}}", "amount": "{{amount}}", "due_date": "{{due_date}}", "items": []}'
      },
      null,
      2
    )
  },
  {
    id: 'lead-generation',
    name: 'Lead Generation Automation',
    description: 'Capture, qualify, and route leads automatically',
    category: WorkflowCategory.leadGenerationAutomation,
    integrationType: IntegrationType.customScript,
    integrationConfig: JSON.stringify(
      {
        scriptName: 'lead-processor.js',
        scriptBody: `// Lead qualification and routing logic
function processLead(lead) {
  // Score the lead based on criteria
  const score = calculateLeadScore(lead);
  
  // Route to appropriate team
  if (score > 80) {
    assignToSalesTeam(lead);
  } else {
    addToNurtureSequence(lead);
  }
}`,
        secrets: 'CRM_API_KEY, SALES_WEBHOOK_URL'
      },
      null,
      2
    )
  }
];
