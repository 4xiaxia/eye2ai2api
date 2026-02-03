# Eye2-2API - 完整项目结构说明

## 项目组成

本项目现在包含两个主要部分：

### 1. 后端服务 (Bun Runtime)
- **文件**: `index.ts`
- **功能**: WebSocket API 代理，支持 13+ AI 模型
- **端口**: 3000 (默认)
- **技术**: Bun Runtime, WebSocket, OpenAI 兼容 API

启动命令:
```bash
bun run --hot index.ts  # 开发
bun run index.ts        # 生产
```

### 2. 前端应用 (Next.js)
- **位置**: `app/` 目录
- **功能**: Web UI 用于与 API 交互
- **特性**: 
  - 💬 实时聊天界面
  - 🧪 API 测试工具
  - 📖 完整文档和集成指南

启动命令:
```bash
npm run dev  # 或 bun run dev
```

## 项目文件结构

```
eye2-2api/
├── 后端文件
│   ├── index.ts              # 主 API 服务器
│   ├── package.json          # Bun 依赖
│   ├── bun.lock              # Bun 锁文件
│   └── Dockerfile            # Docker 配置
│
├── 前端文件
│   ├── app/
│   │   ├── page.tsx          # 主页面（所有功能）
│   │   ├── layout.tsx        # 全局布局
│   │   └── globals.css       # 全局样式
│   │
│   ├── components/
│   │   ├── ChatBox.tsx       # 对话组件
│   │   └── ApiTester.tsx     # API 测试组件
│   │
│   ├── tailwind.config.ts    # Tailwind 配置
│   ├── tsconfig.json         # TypeScript 配置
│   ├── next.config.mjs       # Next.js 配置
│   └── package.json          # Node.js 依赖
│
├── 文档
│   ├── FRONTEND_GUIDE.md     # 前端使用指南
│   ├── INTEGRATION_GUIDE.md  # API 集成指南
│   ├── README_FRONTEND.md    # 本文件
│   └── README.md             # 原始后端文档
│
└── 配置文件
    ├── .gitignore
    ├── pnpm-lock.yaml
    └── 其他配置
```

## 快速开始

### 前置条件
- Node.js 18+ 或 Bun 1.0+

### 一键启动

```bash
# 终端 1: 启动后端
bun run --hot index.ts

# 终端 2: 启动前端
cd app && npm install && npm run dev
# 或者
npm install && npm run dev  # 如果已在正确目录
```

然后访问 `http://localhost:3000`

## 核心功能

### 后端 (API Server)

**端点**:
- `GET /` - 健康检查
- `GET /v1/models` - 获取模型列表
- `POST /v1/chat/completions` - 聊天完成（流式）

**支持的模型**:
```
chat_gpt, claude, gemini, grok_ai, mistral_ai, qwen, 
deepseek, llama, ai21, amazon_nova, glm, moonshot, smart
```

### 前端 (Web UI)

**三大模块**:

1. **Chat** - 与 AI 模型实时对话
   - 支持所有后端模型
   - 实时流式响应
   - 消息历史记录
   - 自定义设置

2. **API Test** - 测试 API 端点
   - 健康检查
   - 模型列表查询
   - 实时响应查看

3. **Documentation** - 完整参考文档
   - 快速开始指南
   - API 参考
   - 代码示例
   - 部署说明

## 配置说明

### 后端配置

环境变量:
```bash
API_MASTER_KEY=your_key      # 可选：API 认证密钥
PORT=3000                    # 服务器端口
```

### 前端配置

环境变量 (`.env.local`):
```bash
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Web UI 中的设置:
- API URL
- API Key
- 默认模型

## 使用指南

### 使用 Web UI 对话

1. 启动两个服务（后端和前端）
2. 访问 `http://localhost:3000`
3. 点击 ⚙️ Settings 配置 API 信息
4. 点击 💬 Chat 进行对话
5. 实时查看 AI 流式响应

### 直接调用 API

```javascript
// JavaScript
const response = await fetch('http://localhost:3000/v1/chat/completions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: 'chat_gpt',
    messages: [{ role: 'user', content: 'Hello!' }],
    stream: true
  })
});
```

```python
# Python
from openai import OpenAI
client = OpenAI(base_url="http://localhost:3000/v1", api_key="any")
response = client.chat.completions.create(
    model="claude",
    messages=[{"role": "user", "content": "Hello!"}]
)
```

## 部署

### Docker 部署

```bash
# 构建镜像
docker build -t eye2-2api .

# 运行容器
docker run -p 3000:3000 eye2-2api
```

### Vercel 部署（前端）

```bash
# 使用 Vercel CLI
npm install -g vercel
vercel

# 或连接 GitHub 自动部署
```

## 文档查阅

- **前端详细指南**: 见 `FRONTEND_GUIDE.md`
- **API 集成指南**: 见 `INTEGRATION_GUIDE.md`
- **后端文档**: 见 `README.md`

## 故障排除

### 连接错误
- 检查后端是否运行 (`http://localhost:3000`)
- 确认前端配置的 API URL 正确
- 检查防火墙和端口设置

### 模型不可用
- 点击 API Test 中的 "List Models" 查看可用模型
- 确保后端正常运行

### 认证失败
- 确认 API Key 配置正确（如后端需要）
- 检查浏览器开发者工具查看错误信息

## 技术栈

### 后端
- Bun Runtime (TypeScript)
- WebSocket API
- Node.js Compatible

### 前端
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- SSE (Server-Sent Events)

## 性能指标

- 后端: 支持并发 WebSocket 连接
- 前端: 流式响应实时显示
- 消息延迟: <100ms (本地)
- 支持大型 AI 模型输出

## 贡献

欢迎提交 Issues 和 Pull Requests！

## 许可证

MIT

## 联系方式

GitHub: https://github.com/4xiaxia/eye2ai2api

---

## 下一步

1. 📖 阅读 `FRONTEND_GUIDE.md` 了解前端详细用法
2. 🔌 查看 `INTEGRATION_GUIDE.md` 集成到你的应用
3. 🚀 部署到云平台或自托管
4. ⭐ 在 GitHub 给个 Star 支持我们！
