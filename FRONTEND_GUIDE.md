# Eye2-2API Frontend 使用指南

## 概述

Eye2-2API 前端提供了一个现代化的 Web 界面来与后端 API 进行交互。它包含三个主要功能模块：

1. **💬 Chat** - 实时对话界面，支持流式响应
2. **🧪 API Test** - API 端点测试工具
3. **📖 Documentation** - 完整的 API 文档和集成指南

## 功能特性

### 1. Chat Module (对话模块)
- 🔄 实时流式对话
- 💾 消息历史记录
- 📱 响应式设计
- ⌚ 时间戳显示
- 🔌 支持所有可用模型

### 2. API Tester (测试工具)
- 🩺 健康检查
- 📋 模型列表查询
- 📊 响应状态显示
- 🔍 JSON 格式化展示

### 3. Documentation (文档)
- 🚀 快速开始指南
- 📚 完整 API 参考
- 💻 代码示例
- 🐳 部署说明

## 快速开始

### 前置条件

- Node.js 18+ 或 Bun 1.0+
- 正在运行的 Eye2-2API 后端服务

### 安装和运行

```bash
# 安装依赖
npm install
# 或
bun install

# 开发模式
npm run dev
# 或
bun run dev

# 生产构建
npm run build
npm start
```

前端将在 `http://localhost:3000` 启动

## 配置说明

### 环境变量

在 `.env.local` 文件中配置：

```env
# API 服务器地址（默认: http://localhost:3000）
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 设置面板

在 Web UI 中点击右上角的 **⚙️ Settings** 按钮，可以配置：

1. **API URL** - 后端 API 服务器地址
2. **API Key** - 可选的身份验证密钥
3. **Model** - 选择默认使用的 AI 模型

设置会自动保存到浏览器本地存储。

## 使用指南

### Chat 对话

1. 点击 **💬 Chat** 标签
2. 在设置中确认 API URL 和模型选择
3. 输入消息并点击 **Send** 发送
4. 等待 AI 的流式响应

#### 支持的模型

```
chat_gpt, claude, gemini, grok_ai, mistral_ai, qwen, 
deepseek, llama, ai21, amazon_nova, glm, moonshot, smart
```

### API 测试

1. 点击 **🧪 API Test** 标签
2. 选择要测试的端点：
   - **Health Check (/)** - 检查服务健康状态
   - **List Models (/v1/models)** - 获取可用模型列表
3. 点击 **Test** 执行请求
4. 查看返回的 JSON 响应

### 查看文档

点击 **📖 Documentation** 标签获取：

- 获取开始指南
- 快速开始示例
- 可用模型列表
- 请求/响应格式说明
- 部署指南

## API 集成

### 直接调用 API

```javascript
// 基础请求
const response = await fetch('http://localhost:3000/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model: 'chat_gpt',
    messages: [
      { role: 'user', content: '你好!' }
    ],
    stream: true
  })
});

// 处理流式响应
const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const chunk = decoder.decode(value);
  console.log(chunk);
}
```

### 带认证的请求

```javascript
const response = await fetch('http://localhost:3000/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer your_api_key'  // 如果配置了 API_MASTER_KEY
  },
  body: JSON.stringify({
    model: 'claude',
    messages: [...]
  })
});
```

## 架构说明

### 项目结构

```
/
├── app/
│   ├── page.tsx           # 主页面（标签切换、设置）
│   ├── layout.tsx         # 全局布局
│   └── globals.css        # 全局样式
├── components/
│   ├── ChatBox.tsx        # 对话组件
│   └── ApiTester.tsx      # API 测试组件
├── tailwind.config.ts     # Tailwind 配置
├── tsconfig.json          # TypeScript 配置
└── next.config.mjs        # Next.js 配置
```

### 关键组件

#### ChatBox.tsx
处理实时对话逻辑：
- 消息发送和接收
- SSE 流式响应处理
- UI 自动滚动
- 加载状态管理

#### ApiTester.tsx
提供 API 测试功能：
- 端点选择和测试
- 响应格式化显示
- 错误处理

#### page.tsx
主应用程序：
- 标签导航
- 设置管理
- 文档展示
- 本地存储集成

## 故障排除

### 连接问题

**错误**: `Failed to fetch` 或 CORS 错误

**解决方案**:
1. 确保后端服务正在运行
2. 检查 API URL 是否正确（Settings ⚙️）
3. 如果跨域，确保后端启用了 CORS
4. 检查浏览器控制台查看具体错误

### 认证失败

**错误**: `401 Unauthorized`

**解决方案**:
1. 如果后端配置了 API_MASTER_KEY，需要在 Settings 中输入正确的 API Key
2. 确保 API Key 格式正确

### 模型不可用

**错误**: 某些模型无法使用

**解决方案**:
1. 点击 🧪 API Test 标签中的 "List Models" 查看实际可用的模型
2. 更新后端代码以添加新模型
3. 确认后端 API 正常运行

## 性能优化

- 使用 WebSocket 代替 HTTP polling（后端已实现）
- 流式响应避免一次性加载大数据
- 消息历史记录浏览器缓存
- 响应式设计适配各种屏幕

## 浏览器兼容性

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- 移动浏览器（iOS Safari, Chrome Mobile）

## 开发指南

### 添加新模型

在 `/app/page.tsx` 中的 `MODELS` 数组添加新模型ID：

```typescript
const MODELS = [
  'chat_gpt',
  'claude',
  // ... 其他模型
  'your_new_model'  // 添加这里
];
```

### 自定义主题

编辑 `/app/globals.css` 和 `/tailwind.config.ts` 来自定义颜色和样式。

### 扩展功能

可以在 `/components` 目录中创建新组件并在 `page.tsx` 中使用。

## 部署

### Vercel 部署（推荐）

```bash
# 连接 GitHub 仓库后，Vercel 会自动部署
# 或使用 Vercel CLI：
npm install -g vercel
vercel
```

### Docker 部署

```bash
docker build -t eye2-frontend .
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://api:3000 eye2-frontend
```

### 环境变量配置

在 Vercel/部署平台中设置：
```
NEXT_PUBLIC_API_URL=https://api.example.com
```

## 许可证

MIT

## 支持

遇到问题？请在 GitHub 上提交 Issue：
https://github.com/4xiaxia/eye2ai2api/issues

## 相关资源

- [Eye2-2API 后端文档](../README.md)
- [Next.js 文档](https://nextjs.org)
- [Tailwind CSS 文档](https://tailwindcss.com)
- [OpenAI API 参考](https://platform.openai.com/docs)
