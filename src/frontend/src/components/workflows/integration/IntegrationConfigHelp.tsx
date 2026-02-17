import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';

export function IntegrationConfigHelp() {
  return (
    <Alert>
      <Info className="h-4 w-4" />
      <AlertDescription className="text-sm">
        Integration configurations are stored as runbooks for reference and documentation. 
        They are not executed by the system. Use these fields to document your automation setup.
      </AlertDescription>
    </Alert>
  );
}
