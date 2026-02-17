import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useEffect, useState } from 'react';

interface WebhookConfigFieldsProps {
  value: string;
  onChange: (value: string) => void;
}

interface WebhookConfig {
  url: string;
  method: string;
  headers: string;
  payload: string;
}

export function WebhookConfigFields({ value, onChange }: WebhookConfigFieldsProps) {
  const [config, setConfig] = useState<WebhookConfig>(() => {
    if (!value) return { url: '', method: 'POST', headers: '', payload: '' };
    try {
      return JSON.parse(value);
    } catch {
      return { url: '', method: 'POST', headers: '', payload: '' };
    }
  });

  useEffect(() => {
    onChange(JSON.stringify(config, null, 2));
  }, [config, onChange]);

  return (
    <div className="space-y-4 border border-border rounded-lg p-4 bg-muted/30">
      <h4 className="font-medium text-sm">Webhook Configuration</h4>

      <div className="space-y-2">
        <Label htmlFor="webhook-url">Webhook URL</Label>
        <Input
          id="webhook-url"
          placeholder="https://api.example.com/webhook"
          value={config.url}
          onChange={(e) => setConfig({ ...config, url: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="webhook-method">HTTP Method</Label>
        <Select value={config.method} onValueChange={(v) => setConfig({ ...config, method: v })}>
          <SelectTrigger id="webhook-method">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="GET">GET</SelectItem>
            <SelectItem value="POST">POST</SelectItem>
            <SelectItem value="PUT">PUT</SelectItem>
            <SelectItem value="PATCH">PATCH</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="webhook-headers">Headers (JSON format)</Label>
        <Textarea
          id="webhook-headers"
          placeholder='{"Authorization": "Bearer token", "Content-Type": "application/json"}'
          value={config.headers}
          onChange={(e) => setConfig({ ...config, headers: e.target.value })}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="webhook-payload">Sample Payload (JSON format)</Label>
        <Textarea
          id="webhook-payload"
          placeholder='{"event": "workflow_triggered", "data": {...}}'
          value={config.payload}
          onChange={(e) => setConfig({ ...config, payload: e.target.value })}
          rows={4}
        />
      </div>
    </div>
  );
}
