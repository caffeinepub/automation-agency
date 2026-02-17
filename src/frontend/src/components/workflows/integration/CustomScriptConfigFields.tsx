import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useEffect, useState } from 'react';

interface CustomScriptConfigFieldsProps {
  value: string;
  onChange: (value: string) => void;
}

interface ScriptConfig {
  scriptName: string;
  scriptBody: string;
  secrets: string;
}

export function CustomScriptConfigFields({ value, onChange }: CustomScriptConfigFieldsProps) {
  const [config, setConfig] = useState<ScriptConfig>(() => {
    if (!value) return { scriptName: '', scriptBody: '', secrets: '' };
    try {
      return JSON.parse(value);
    } catch {
      return { scriptName: '', scriptBody: '', secrets: '' };
    }
  });

  useEffect(() => {
    onChange(JSON.stringify(config, null, 2));
  }, [config, onChange]);

  return (
    <div className="space-y-4 border border-border rounded-lg p-4 bg-muted/30">
      <h4 className="font-medium text-sm">Custom Script Configuration</h4>

      <div className="space-y-2">
        <Label htmlFor="script-name">Script Name</Label>
        <Input
          id="script-name"
          placeholder="email-processor.js"
          value={config.scriptName}
          onChange={(e) => setConfig({ ...config, scriptName: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="script-body">Script Body / Pseudocode</Label>
        <Textarea
          id="script-body"
          placeholder="// Your script logic here&#10;function processEmail(data) {&#10;  // Implementation&#10;}"
          value={config.scriptBody}
          onChange={(e) => setConfig({ ...config, scriptBody: e.target.value })}
          rows={8}
          className="font-mono text-sm"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="script-secrets">Required Secrets (comma-separated)</Label>
        <Input
          id="script-secrets"
          placeholder="API_KEY, DATABASE_URL, SECRET_TOKEN"
          value={config.secrets}
          onChange={(e) => setConfig({ ...config, secrets: e.target.value })}
        />
      </div>
    </div>
  );
}
