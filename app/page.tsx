'use client';

import { useState, useEffect } from 'react';
import { ChatBox } from '@/components/ChatBox';
import { ApiTester } from '@/components/ApiTester';

const DEFAULT_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const MODELS = [
  'chat_gpt',
  'claude',
  'gemini',
  'grok_ai',
  'mistral_ai',
  'qwen',
  'deepseek',
  'llama',
  'ai21',
  'amazon_nova',
  'glm',
  'moonshot',
  'smart',
];

export default function Home() {
  const [apiUrl, setApiUrl] = useState(DEFAULT_API_URL);
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('chat_gpt');
  const [activeTab, setActiveTab] = useState<'chat' | 'test' | 'docs'>('chat');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('eye2api_settings');
    if (saved) {
      try {
        const { url, key, model: savedModel } = JSON.parse(saved);
        setApiUrl(url);
        setApiKey(key);
        setModel(savedModel);
      } catch (e) {
        console.log('Failed to load saved settings');
      }
    }
  }, []);

  const saveSettings = () => {
    localStorage.setItem(
      'eye2api_settings',
      JSON.stringify({ url: apiUrl, key: apiKey, model })
    );
    setShowSettings(false);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      {/* Header */}
      <header className="glass border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl">👁️</div>
            <div>
              <h1 className="text-xl font-bold gradient-text">Eye2-2API</h1>
              <p className="text-xs text-slate-400">AI Model API Proxy v4.5.0</p>
            </div>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors text-sm font-medium"
          >
            ⚙️ Settings
          </button>
        </div>
      </header>

      {/* Settings Panel */}
      {showSettings && (
        <div className="glass border-b border-slate-700">
          <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">API URL</label>
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="http://localhost:3000"
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-xs text-slate-400 mt-1">Default: {DEFAULT_API_URL}</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">API Key (Optional)</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Leave empty if not required"
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Model</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {MODELS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={saveSettings}
              className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium transition-colors"
            >
              Save Settings
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-700">
          {(['chat', 'test', 'docs'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'chat' && '💬 Chat'}
              {tab === 'test' && '🧪 API Test'}
              {tab === 'docs' && '📖 Documentation'}
            </button>
          ))}
        </div>

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="h-[600px]">
            <ChatBox apiKey={apiKey} apiUrl={apiUrl} model={model} />
          </div>
        )}

        {/* API Test Tab */}
        {activeTab === 'test' && (
          <div className="space-y-6">
            <div className="glass p-6 rounded-lg">
              <h2 className="text-xl font-bold mb-4">API Endpoint Tester</h2>
              <ApiTester apiUrl={apiUrl} apiKey={apiKey} />
            </div>

            <div className="glass p-6 rounded-lg space-y-4">
              <h3 className="text-lg font-semibold">Available Endpoints</h3>
              <div className="space-y-3 text-sm">
                <div className="p-3 bg-slate-700/50 rounded">
                  <p className="font-mono text-emerald-400">GET /</p>
                  <p className="text-slate-400">Health check and service info</p>
                </div>
                <div className="p-3 bg-slate-700/50 rounded">
                  <p className="font-mono text-emerald-400">GET /v1/models</p>
                  <p className="text-slate-400">List available AI models</p>
                </div>
                <div className="p-3 bg-slate-700/50 rounded">
                  <p className="font-mono text-emerald-400">POST /v1/chat/completions</p>
                  <p className="text-slate-400">Stream chat completions (OpenAI compatible)</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Documentation Tab */}
        {activeTab === 'docs' && (
          <div className="space-y-6">
            {/* Getting Started */}
            <div className="glass p-6 rounded-lg">
              <h2 className="text-2xl font-bold mb-4 gradient-text">Getting Started</h2>
              <div className="space-y-4">
                <p className="text-slate-300">
                  Eye2-2API is a powerful API proxy that provides unified access to multiple AI models through
                  an OpenAI-compatible interface.
                </p>
                <div className="bg-slate-700/50 p-4 rounded-lg space-y-2">
                  <p className="font-semibold text-indigo-400">Key Features:</p>
                  <ul className="list-disc list-inside space-y-1 text-slate-300">
                    <li>13+ AI Models (GPT-4, Claude, Gemini, and more)</li>
                    <li>OpenAI-compatible API endpoints</li>
                    <li>Real-time streaming responses</li>
                    <li>CORS-enabled for browser access</li>
                    <li>Optional API key authentication</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Quick Start */}
            <div className="glass p-6 rounded-lg">
              <h2 className="text-2xl font-bold mb-4">Quick Start</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-indigo-400 mb-2">1. Basic Request</h3>
                  <pre className="bg-slate-900 p-4 rounded text-xs overflow-auto border border-slate-700">
                    {`curl -X POST http://localhost:3000/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "chat_gpt",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ],
    "stream": true
  }'`}
                  </pre>
                </div>

                <div>
                  <h3 className="font-semibold text-indigo-400 mb-2">2. With API Key</h3>
                  <pre className="bg-slate-900 p-4 rounded text-xs overflow-auto border border-slate-700">
                    {`curl -X POST http://localhost:3000/v1/chat/completions \\
  -H "Authorization: Bearer your_api_key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "claude",
    "messages": [...]
  }'`}
                  </pre>
                </div>

                <div>
                  <h3 className="font-semibold text-indigo-400 mb-2">3. JavaScript/Fetch</h3>
                  <pre className="bg-slate-900 p-4 rounded text-xs overflow-auto border border-slate-700">
                    {`const response = await fetch('http://localhost:3000/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer api_key'
  },
  body: JSON.stringify({
    model: 'gemini',
    messages: [{role: 'user', content: 'Hello!'}],
    stream: true
  })
});`}
                  </pre>
                </div>
              </div>
            </div>

            {/* API Reference */}
            <div className="glass p-6 rounded-lg">
              <h2 className="text-2xl font-bold mb-4">Available Models</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {MODELS.map((m) => (
                  <div key={m} className="p-3 bg-slate-700/50 rounded border border-slate-600 hover:border-indigo-500 transition-colors">
                    <p className="font-mono text-sm text-emerald-400">{m}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Request Format */}
            <div className="glass p-6 rounded-lg">
              <h2 className="text-2xl font-bold mb-4">Request Format</h2>
              <pre className="bg-slate-900 p-4 rounded text-xs overflow-auto border border-slate-700">
                {`{
  "model": "string",           // Required: Model ID
  "messages": [                // Required: Message history
    {
      "role": "user|assistant",
      "content": "string"
    }
  ],
  "stream": boolean            // Optional: Enable streaming (default: false)
}`}
              </pre>
            </div>

            {/* Response Format */}
            <div className="glass p-6 rounded-lg">
              <h2 className="text-2xl font-bold mb-4">Response Format</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-indigo-400 mb-2">Non-streaming Response:</h3>
                  <pre className="bg-slate-900 p-4 rounded text-xs overflow-auto border border-slate-700">
                    {`{
  "id": "chatcmpl-xxx",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "chat_gpt",
  "choices": [{
    "index": 0,
    "message": {
      "role": "assistant",
      "content": "Response text..."
    },
    "finish_reason": "stop"
  }]
}`}
                  </pre>
                </div>

                <div>
                  <h3 className="font-semibold text-indigo-400 mb-2">Streaming Response (SSE):</h3>
                  <pre className="bg-slate-900 p-4 rounded text-xs overflow-auto border border-slate-700">
                    {`data: {"id":"chatcmpl-xxx","object":"chat.completion.chunk","created":1234567890,"model":"chat_gpt","choices":[{"index":0,"delta":{"content":"Hello"},"finish_reason":null}]}

data: {"id":"chatcmpl-xxx","object":"chat.completion.chunk","created":1234567890,"model":"chat_gpt","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}

data: [DONE]`}
                  </pre>
                </div>
              </div>
            </div>

            {/* Deployment */}
            <div className="glass p-6 rounded-lg">
              <h2 className="text-2xl font-bold mb-4">Deployment</h2>
              <div className="space-y-4 text-slate-300">
                <p>Eye2-2API runs on Bun runtime. Deploy with:</p>
                <pre className="bg-slate-900 p-4 rounded text-xs overflow-auto border border-slate-700">
                  {`# Development
bun run --hot index.ts

# Production
bun run index.ts

# Or with Docker
docker build -t eye2-2api .
docker run -p 3000:3000 eye2-2api`}
                </pre>
                <p className="text-sm">Environment variables:</p>
                <ul className="list-disc list-inside space-y-1 text-slate-400">
                  <li>API_MASTER_KEY: API authentication key (optional)</li>
                  <li>PORT: Server port (default: 3000)</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-700 mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>Eye2-2API v4.5.0 • Bun Runtime • OpenAI-Compatible API Proxy</p>
          <p className="mt-2">
            <a href="https://github.com/4xiaxia/eye2ai2api" className="text-indigo-400 hover:text-indigo-300">
              GitHub Repository
            </a>
          </p>
        </div>
      </footer>
    </main>
  );
}
