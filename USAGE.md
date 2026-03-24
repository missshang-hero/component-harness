# 前端组件生成器 Harness - 使用指南

## 项目概述

这是一个完整的 **Harness Engineering** 项目示例，展示了如何构建一个根据需求描述自动生成前端组件的 Harness 系统。

## 核心特性

- ✅ **7步执行流程**: 分析 → 设计 → 实现 → 样式 → 测试 → 文档 → 验证
- ✅ **Checkpoint 机制**: 支持断点续传，避免重复执行
- ✅ **多框架支持**: React + Vue
- ✅ **多种样式方案**: CSS Modules / Styled Components / Tailwind / SCSS
- ✅ **完整测试**: 自动生成单元测试
- ✅ **文档生成**: 自动生成 Storybook 和 README
- ✅ **质量验证**: 自动代码质量检查

## 项目结构

```
component-harness/
├── src/
│   ├── core/               # 核心模块
│   │   ├── config.ts       # 配置管理
│   │   ├── checkpoint.ts   # Checkpoint 持久化执行
│   │   ├── llm.ts          # LLM 客户端封装
│   │   └── harness.ts      # Harness 执行引擎
│   ├── steps/              # 执行步骤
│   │   ├── analyze.ts      # 步骤1: 需求分析
│   │   ├── design.ts       # 步骤2: 组件设计
│   │   ├── implement.ts    # 步骤3: 代码实现
│   │   ├── style.ts        # 步骤4: 样式生成
│   │   ├── test.ts         # 步骤5: 测试生成
│   │   ├── document.ts     # 步骤6: 文档生成
│   │   └── validate.ts     # 步骤7: 验证检查
│   ├── prompts/            # Prompt 模板
│   │   └── index.ts        # 所有 LLM Prompt
│   ├── types/              # TypeScript 类型定义
│   ├── cli.ts              # 命令行入口
│   └── index.ts            # 库入口
├── dist/                   # 编译输出
├── harness.config.yaml     # 配置文件
├── package.json
└── README.md
```

## 快速开始

### 1. 安装依赖

```bash
cd component-harness
npm install
```

### 2. 配置 API Key

```bash
# 编辑 .env 文件，添加你的 OpenAI API Key
OPENAI_API_KEY=sk-your-api-key-here
```

### 3. 编译代码

```bash
npm run build
```

### 4. 运行示例

```bash
# 方式1: 使用示例脚本
node example.js

# 方式2: 使用 CLI
npm run harness generate \
  --description "创建一个带有加载状态的按钮组件" \
  --name "LoadingButton"
```

## 使用方式

### 方式1: CLI 命令行

```bash
# 基本用法
npm run harness gen -d "创建一个用户头像组件，支持点击事件" -n UserAvatar

# 完整选项
npm run harness generate \
  --description "创建一个带有加载状态的按钮组件，支持多种尺寸和变体" \
  --name "LoadingButton" \
  --framework react \
  --language typescript \
  --styling css-modules \
  --testing vitest
```

### 方式2: 编程方式

```typescript
import { ComponentHarness } from './dist/core/harness.js';
import { CheckpointManager } from './dist/core/checkpoint.js';
import { LLMClient } from './dist/core/llm.js';
import { loadConfig } from './dist/core/config.js';

// 初始化
const config = loadConfig();
const llm = new LLMClient({
  provider: 'openai',
  apiKey: process.env.OPENAI_API_KEY,
  modelName: 'gpt-4o-mini'
});
const checkpointManager = new CheckpointManager('./.checkpoints');

// 创建 Harness
const harness = new ComponentHarness({
  llm,
  checkpointManager,
  config,
  outputDir: './output'
});

// 执行生成
const result = await harness.execute({
  description: '创建一个带有加载状态的按钮组件',
  name: 'LoadingButton',
  config: {
    framework: 'react',
    language: 'typescript',
    styling: 'css-modules'
  }
});
```

## 核心概念学习

### 1. Prompt Engineering

查看 `src/prompts/index.ts` 学习如何设计有效的 Prompt：

```typescript
// 示例: 需求分析 Prompt
export function createAnalysisPrompt(description: string, config: ComponentConfig) {
  const system = `You are an expert frontend component analyst...
  
You must respond with valid JSON in the following format:
{
  "componentName": "...",
  "purpose": "...",
  "keyFeatures": [...]
}`;

  const user = `Analyze the following component requirement: ${description}`;
  
  return { system, user };
}
```

### 2. Checkpoint 机制

查看 `src/core/checkpoint.ts` 学习持久化执行：

```typescript
// 自动保存和恢复执行状态
const checkpoint = await checkpointContext.execute(
  input,
  async (input) => {
    // 执行步骤
    return result;
  }
);
```

### 3. 约束设计

查看 `harness.config.yaml` 学习如何定义约束：

```yaml
constraints:
  codeQuality:
    maxLinesPerFunction: 50
    maxProps: 10
    requirePropTypes: true
  
  testing:
    minCoverage: 80
    requiredTestCases:
      - "rendering"
      - "props"
      - "events"
```

## 扩展开发

### 添加新的执行步骤

1. 在 `src/steps/` 创建新步骤文件
2. 在 `src/steps/index.ts` 导出
3. 在 `src/core/harness.ts` 中调用

### 自定义 Prompt

编辑 `src/prompts/index.ts` 修改或添加 Prompt 模板。

### 添加验证规则

编辑 `src/steps/validate.ts` 添加新的代码质量检查。

## 调试技巧

### 查看 Checkpoint

```bash
ls -la .checkpoints/
```

### 清理 Checkpoint

```bash
npm run harness clean
```

### 查看详细日志

设置环境变量:
```bash
DEBUG=true npm run harness gen -d "..."
```

## 常见问题

### Q: API Key 错误?
确保 `.env` 文件中的 `OPENAI_API_KEY` 正确设置。

### Q: 编译错误?
运行 `npm install` 确保所有依赖已安装。

### Q: 生成质量不佳?
- 提供更详细的组件描述
- 调整 `harness.config.yaml` 中的约束
- 尝试使用更强的模型 (gpt-4o)

## 下一步学习

1. **阅读源代码**: 从 `src/core/harness.ts` 开始理解执行流程
2. **实验 Prompt**: 修改 `src/prompts/index.ts` 观察效果变化
3. **添加功能**: 尝试添加新的执行步骤或验证规则
4. **可视化**: 基于你的前端技能，为 Harness 添加 Web 界面

## 参考资源

- [LangChain 文档](https://js.langchain.com/)
- [Harness Engineering 博客系列](../)
- [OpenAI API 文档](https://platform.openai.com/docs)
