'use client';

import { useState } from 'react';

interface TestResult {
  status: number;
  data: Record<string, unknown>;
  error?: string;
}

interface ApiTesterProps {
  apiUrl: string;
  apiKey: string;
}

export function ApiTester({ apiUrl, apiKey }: ApiTesterProps) {
  const [result, setResult] = useState<TestResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedTest, setSelectedTest] = useState<'health' | 'models'>('health');

  const testHealth = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/`);
      const data = await response.json();
      setResult({
        status: response.status,
        data,
      });
    } catch (error) {
      setResult({
        status: 500,
        data: {},
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setLoading(false);
    }
  };

  const testModels = async () => {
    setLoading(true);
    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }

      const response = await fetch(`${apiUrl}/v1/models`, {
        headers,
      });
      const data = await response.json();
      setResult({
        status: response.status,
        data,
      });
    } catch (error) {
      setResult({
        status: 500,
        data: {},
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTest = () => {
    if (selectedTest === 'health') {
      testHealth();
    } else {
      testModels();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <select
          value={selectedTest}
          onChange={(e) => setSelectedTest(e.target.value as 'health' | 'models')}
          className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="health">Health Check (/)</option>
          <option value="models">List Models (/v1/models)</option>
        </select>
        <button
          onClick={handleTest}
          disabled={loading}
          className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Testing...' : 'Test'}
        </button>
      </div>

      {result && (
        <div className={`p-4 rounded-lg border ${result.error ? 'bg-red-900/20 border-red-700' : 'glass border-slate-600'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">Status: {result.status}</span>
            {result.error && <span className="text-red-400 text-sm">{result.error}</span>}
          </div>
          <pre className="bg-slate-900 p-3 rounded text-sm overflow-auto max-h-64 text-slate-300">
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
