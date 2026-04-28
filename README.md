# LCDPG - AI 工作流平台

一个基于 React + NestJS 的可视化 AI 工作流编排平台，支持知识库 RAG、MCP 工具集成和智能体应用构建。

## 技术栈

### 前端
- **框架**: React 19 + TypeScript
- **构建工具**: Vite
- **状态管理**: Zustand
- **UI 组件**: Ant Design 6
- **工作流画布**: @xyflow/react
- **路由**: React Router v7
- **样式**: SCSS

### 后端
- **框架**: NestJS 11 + TypeScript
- **数据库**: MySQL + Prisma ORM
- **认证**: JWT + Passport
- **AI 服务**: 阿里云百炼 (Qwen)
- **文件上传**: Multer

## 功能特性

- 可视化工作流编排（节点拖拽、连线）
- 知识库管理（RAG 检索增强）
- 文档上传与智能分块
- MCP 工具集成
- 用户认证与权限管理
- 实时对话与流式响应

## 快速开始

### 环境要求
- Node.js 20+
- MySQL 8.0+
- pnpm

### 1. 克隆项目

```bash
git clone <repository-url>
cd LCDPG
```

### 2. 数据库配置

创建 MySQL 数据库：

```sql
CREATE DATABASE aiflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

配置后端环境变量 `backend/.env`：

```env
DATABASE_URL="mysql://root:123456@localhost:3306/aiflow"
QWEN_API_KEY=your-qwen-api-key
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
```

### 3. 安装依赖

```bash
# 后端
cd backend
pnpm install

# 前端
cd ../frontend
pnpm install
```

### 4. 数据库迁移

```bash
cd backend
pnpm prisma migrate dev
# 或
pnpm prisma db push
```

### 5. 启动服务

```bash
# 后端（端口 3001）
cd backend
pnpm start:dev

# 前端（端口 5173）
cd frontend
pnpm dev
```

访问 http://localhost:5173

## 项目结构

```
LCDPG/
├── backend/                 # NestJS 后端
│   ├── src/
│   │   ├── modules/         # 功能模块
│   │   │   ├── user/        # 用户模块
│   │   │   ├── app/         # 应用管理
│   │   │   ├── workflow/    # 工作流
│   │   │   ├── rag/         # 知识库 RAG
│   │   │   ├── skill/       # 工具技能
│   │   │   └── mcp/         # MCP 协议
│   │   ├── common/          # 公共模块
│   │   └── main.ts          # 入口文件
│   └── prisma/
│       └── schema.prisma    # 数据库模型
│
└── frontend/                # React 前端
    ├── src/
    │   ├── pages/           # 页面组件
    │   ├── components/      # 公共组件
    │   ├── store/           # 状态管理
    │   ├── utils/           # 工具函数
    │   └── types/           # TypeScript 类型
    └── package.json
```

## 核心模块说明

### 工作流 (Workflow)
- 可视化节点编辑器
- 支持开始节点、AI 节点、知识库节点、工具节点、结束节点
- 节点间数据流传递

### 知识库 (RAG)
- 文档上传（支持 txt、md、json 等文本格式）
- 智能分块（滑动窗口算法，支持重叠）
- 向量检索（基于 Qwen Embedding）
- 文档分块预览

### 工具技能 (Skill)
- 内置工具：天气查询、网页搜索等
- MCP 协议集成
- 自定义工具配置

### MCP 协议 (Model Context Protocol)
MCP 是一个开放协议，用于标准化 AI 模型与外部工具/资源的交互。

**当前实现**
- 内置工具注册：
  - `echo` - 回显消息
  - `calculator` - 基础算术运算（加减乘除）
- 工具描述Schema（JSON Schema 格式）
- 动态工具发现和调用

**API**
```typescript
GET  /mcp/tools         
POST /mcp/invoke        
```

**工具调用示例**
```json
POST /mcp/invoke
{
  "toolName": "calculator",
  "params": {
    "a": 10,
    "b": 20,
    "operation": "add"
  }
}
```

### AI 服务 (AI)
- **工作流执行**：支持同步和流式(SSE)执行
- **智能对话**：基于 Qwen 大模型的流式对话
- **RAG 增强检索**：对接知识库进行上下文增强
- **对话历史管理**：自动保存和查询历史记录

#### AI 核心功能

**1. 工作流执行**
```typescript
POST /ai/run           
POST /ai/stream-run    
```

**2. 智能对话**
```typescript
POST /ai/chat         
GET  /ai/chat-histories/:sessionId  
GET  /ai/chat-histories        
```

对话支持功能：
- 流式响应（打字机效果）
- 多轮对话（历史记录传递）
- RAG 知识库检索（自动注入上下文）
- 引用溯源（显示参考文档）
- 自动保存对话记录

**3. LLM 调用**
- 模型：阿里云百炼 Qwen (qwen-turbo)
- 支持系统提示词
- 可调参数：temperature、max_tokens
- 错误降级处理

## API 文档

启动后端后访问：http://localhost:3001/api

主要接口：

**认证**
- `POST /auth/login` - 用户登录
- `POST /auth/register` - 用户注册

**知识库 RAG**
- `GET /rag/knowledge-bases` - 知识库列表
- `POST /rag/documents/upload` - 文档上传
- `GET /rag/documents/:id/chunks` - 获取文档分块

**AI 服务**
- `POST /ai/run` - 同步执行工作流
- `POST /ai/stream-run` - 流式执行工作流 (SSE)
- `POST /ai/chat` - 智能对话 (SSE)
- `GET /ai/chat-histories` - 获取对话历史列表

**工作流**
- `POST /workflow/execute` - 执行工作流
- `GET /workflow/:id` - 获取工作流详情

**MCP 工具**
- `GET /mcp/tools` - 获取工具列表
- `POST /mcp/invoke` - 调用工具

## 开发计划

- [x] 用户认证系统
- [x] 工作流可视化编辑器
- [x] 知识库 RAG 功能
- [x] 文档上传与分块
- [x] AI 对话流式响应
- [x] 工作流同步/流式执行
- [ ] 更多节点类型（条件分支、循环）
- [ ] 工作流版本管理
- [ ] 多模型支持（GPT、Claude、文心等）
- [ ] 函数调用（Function Calling）
- [ ] 智能体自动规划（Agent Planning）

## 许可证

MIT License
