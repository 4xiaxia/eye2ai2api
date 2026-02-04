# Eye2-2API 集成指南

## 概述

本指南说明如何在你的应用程序中集成 Eye2-2API。该 API 实现了 OpenAI 兼容的接口，可以与大多数 OpenAI 客户端库配合使用。

## 目录

1. [标准集成](#标准集成)
2. [JavaScript/TypeScript](#javascripttypescript)
3. [Python](#python)
4. [Node.js](#nodejs)
5. [cURL](#curl)
6. [高级配置](#高级配置)
7. [错误处理](#错误处理)
8. [性能最佳实践](#性能最佳实践)

## 标准集成

### 基本端点

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | `/` | 健康检查和服务信息 |
| GET | `/v1/models` | 列出可用模型 |
| POST | `/v1/chat/completions` | 聊天完成（支持流式） |

### 请求头

```
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY (可选)
```

## JavaScript/TypeScript

### 基本使用

```typescript
// 简单请求
async function chat(message: string) {
  const response = await fetch('http://localhost:3000/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'chat_gpt',
      messages: [
        { role: 'system', content: '你是一个有帮助的助手' },
        { role: 'user', content: message }
      ],
      stream: false
    })
  });

  const data = await response.json();
  return data.choices[0].message.content;
}

// 使用
const reply = await chat('你好！');
console.log(reply);
```

### 流式响应

```typescript
async function* streamChat(messages: Array<{role: string, content: string}>) {
  const response = await fetch('http://localhost:3000/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude',
      messages,
      stream: true
    })
  });

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();

  if (!reader) return;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split('\n');

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        if (data === '[DONE]') return;

        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) yield content;
        } catch (e) {
          // 跳过无效的 JSON
        }
      }
    }
  }
}

// 使用
for await (const chunk of streamChat([
  { role: 'user', content: '讲个笑话' }
])) {
  process.stdout.write(chunk);
}
```

### 使用 OpenAI 兼容库

```typescript
import OpenAI from 'openai';

// 创建客户端（指向本地 Eye2-2API）
const client = new OpenAI({
  apiKey: 'your-api-key-or-anything',
  baseURL: 'http://localhost:3000/v1',
});

// 非流式调用
const message = await client.chat.completions.create({
  model: 'chat_gpt',
  messages: [
    { role: 'system', content: '你是一个有帮助的助手' },
    { role: 'user', content: '什么是人工智能？' }
  ],
});

console.log(message.choices[0].message.content);

// 流式调用
const stream = await client.chat.completions.create({
  model: 'gemini',
  messages: [
    { role: 'user', content: '解释量子计算' }
  ],
  stream: true,
});

for await (const chunk of stream) {
  process.stdout.write(chunk.choices[0]?.delta?.content || '');
}
```

## Python

### 使用 OpenAI 库

```python
from openai import OpenAI

# 创建客户端
client = OpenAI(
    api_key="your-api-key",
    base_url="http://localhost:3000/v1"
)

# 非流式请求
response = client.chat.completions.create(
    model="claude",
    messages=[
        {"role": "system", "content": "你是一个有帮助的助手"},
        {"role": "user", "content": "Python 是什么？"}
    ]
)

print(response.choices[0].message.content)

# 流式请求
with client.chat.completions.create(
    model="grok_ai",
    messages=[
        {"role": "user", "content": "讲述一个故事"}
    ],
    stream=True,
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
```

### 原生 HTTP 请求

```python
import requests
import json

def chat_with_eye2(message: str, model: str = "chat_gpt"):
    """调用 Eye2-2API"""
    
    url = "http://localhost:3000/v1/chat/completions"
    headers = {
        "Content-Type": "application/json",
        # "Authorization": "Bearer your-api-key"  # 如果需要认证
    }
    
    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": message}
        ],
        "stream": False
    }
    
    response = requests.post(url, json=payload, headers=headers)
    response.raise_for_status()
    
    return response.json()["choices"][0]["message"]["content"]

# 使用
reply = chat_with_eye2("你好，请问天气如何？")
print(reply)
```

### 流式响应（Python）

```python
import requests
import json

def stream_chat_with_eye2(message: str, model: str = "chat_gpt"):
    """流式调用 Eye2-2API"""
    
    url = "http://localhost:3000/v1/chat/completions"
    headers = {
        "Content-Type": "application/json",
    }
    
    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": message}
        ],
        "stream": True
    }
    
    response = requests.post(url, json=payload, headers=headers, stream=True)
    response.raise_for_status()
    
    for line in response.iter_lines():
        if line:
            line = line.decode('utf-8')
            if line.startswith('data: '):
                data = line[6:]
                if data == '[DONE]':
                    break
                try:
                    chunk = json.loads(data)
                    content = chunk.get('choices', [{}])[0].get('delta', {}).get('content', '')
                    if content:
                        print(content, end='', flush=True)
                except json.JSONDecodeError:
                    pass

# 使用
stream_chat_with_eye2("讲个关于人工智能的故事")
```

## Node.js

### 使用 axios 库

```javascript
const axios = require('axios');

async function callEye2API(messages, model = 'chat_gpt', stream = false) {
  try {
    const response = await axios.post('http://localhost:3000/v1/chat/completions', {
      model,
      messages,
      stream
    }, {
      headers: {
        'Content-Type': 'application/json'
        // 'Authorization': 'Bearer your-api-key'
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('API 错误:', error.response?.data || error.message);
    throw error;
  }
}

// 使用
(async () => {
  const result = await callEye2API([
    { role: 'user', content: 'Node.js 是什么？' }
  ]);
  
  console.log(result.choices[0].message.content);
})();
```

### 流式请求（Node.js）

```javascript
const http = require('http');

function streamEye2API(messages, model = 'chat_gpt') {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      model,
      messages,
      stream: true
    });

    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const req = http.request(options, (res) => {
      let fullData = '';

      res.on('data', (chunk) => {
        fullData += chunk.toString();
        
        const lines = fullData.split('\n');
        fullData = lines[lines.length - 1];

        lines.slice(0, -1).forEach(line => {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') return;
            
            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                process.stdout.write(content);
              }
            } catch (e) {
              // 跳过无效 JSON
            }
          }
        });
      });

      res.on('end', () => {
        resolve();
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

// 使用
streamEye2API([
  { role: 'user', content: '解释异步编程' }
], 'gemini');
```

## cURL

### 基本请求

```bash
# 获取服务信息
curl http://localhost:3000/

# 列出可用模型
curl http://localhost:3000/v1/models

# 发送消息
curl -X POST http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "chat_gpt",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'
```

### 流式响应

```bash
curl -X POST http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant"},
      {"role": "user", "content": "Tell me a story"}
    ],
    "stream": true
  }' \
  | while IFS= read -r line; do
    echo "$line"
  done
```

### 带 API Key

```bash
curl -X POST http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your_api_key" \
  -d '{
    "model": "grok_ai",
    "messages": [
      {"role": "user", "content": "What is AI?"}
    ]
  }'
```

## 高级配置

### 设置 API Key

如果后端配置了 `API_MASTER_KEY` 环境变量：

```typescript
// 所有请求中包含认证头
const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${process.env.API_KEY}`
};
```

### 自定义超时

```typescript
// JavaScript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 秒超时

try {
  const response = await fetch(apiUrl, {
    signal: controller.signal,
    // ... 其他选项
  });
} finally {
  clearTimeout(timeoutId);
}
```

### 重试机制

```typescript
async function callWithRetry(
  fn: () => Promise<Response>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<Response> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, delayMs * (i + 1)));
    }
  }
  throw new Error('Retry failed');
}

// 使用
const response = await callWithRetry(() =>
  fetch('http://localhost:3000/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'chat_gpt', messages: [...] })
  })
);
```

## 错误处理

### 常见错误

```typescript
try {
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const error = await response.json();
    console.error('API 错误:', error);
    
    switch (response.status) {
      case 401:
        console.error('认证失败，检查 API Key');
        break;
      case 404:
        console.error('端点不存在');
        break;
      case 500:
        console.error('服务器错误');
        break;
    }
  }

  const data = await response.json();
  return data;
} catch (error) {
  console.error('网络错误:', error);
  throw error;
}
```

### 流式响应错误处理

```typescript
const reader = response.body?.getReader();
try {
  while (true) {
    const { done, value } = await reader!.read();
    if (done) break;

    const chunk = decoder.decode(value);
    // 处理数据...
  }
} catch (error) {
  console.error('流式读取错误:', error);
} finally {
  reader?.cancel();
}
```

## 性能最佳实践

### 1. 连接池

```typescript
// 复用 HTTP 连接
const agent = new http.Agent({ 
  keepAlive: true,
  maxSockets: 50
});

const response = await fetch(url, {
  agent: agent
});
```

### 2. 流式处理大响应

```typescript
// 好：使用流式处理
const response = await fetch(url, { stream: true });
const reader = response.body.getReader();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  // 处理小块数据
}

// 不好：一次性加载所有数据
const response = await fetch(url);
const bigData = await response.text();
```

### 3. 缓存响应

```typescript
const cache = new Map();

async function cachedFetch(key: string, fn: () => Promise<any>, ttl: number = 3600000) {
  if (cache.has(key)) {
    return cache.get(key);
  }

  const result = await fn();
  cache.set(key, result);
  
  setTimeout(() => cache.delete(key), ttl);
  return result;
}

// 使用
const models = await cachedFetch(
  'models',
  () => fetch('/v1/models').then(r => r.json())
);
```

### 4. 并行请求

```typescript
// 使用 Promise.all 发送多个请求
const results = await Promise.all([
  fetch(`${url}/v1/models`).then(r => r.json()),
  fetch(`${url}/`).then(r => r.json()),
  // ... 更多请求
]);
```

## 常见问题

**Q: 我可以在生产环境使用这个吗？**
A: 可以，但请确保部署安全配置和 API Key 保护。

**Q: 支持哪些模型？**
A: 查看 `GET /v1/models` 端点获取完整列表。

**Q: 如何处理速率限制？**
A: 在后端配置 API_MASTER_KEY 进行认证。

**Q: 支持图像输入吗？**
A: 当前版本仅支持文本。

## 更多资源

- [OpenAI API 文档](https://platform.openai.com/docs/api-reference/chat)
- [Eye2-2API GitHub](https://github.com/4xiaxia/eye2ai2api)
- [WebSocket 文档](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
