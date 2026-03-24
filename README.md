# 前端组件生成器 Harness

根据需求描述自动生成 React/Vue 组件的 Harness Engineering 项目。

## 功能特性

- 🤖 **AI 驱动**: 基于 LLM 自动生成组件代码
- ⚛️ **多框架支持**: React + Vue
- 📝 **TypeScript 优先**: 完整的类型支持
- 🎨 **多种样式方案**: CSS Modules / Styled Components / Tailwind / SCSS
- 🧪 **自动测试**: 生成单元测试（Vitest / Jest）
- 📖 **完整文档**: 自动生成 Storybook 和 README
- 💾 **断点续传**: Checkpoint 机制支持中断恢复
- ✅ **质量验证**: 自动代码质量检查

## 快速开始

### 1. 安装依赖

```bash
cd component-harness
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env，添加你的 OpenAI API Key
```

### 3. 生成组件

```bash
# 生成一个按钮组件
npm run harness generate \
  --description "创建一个带有加载状态的按钮组件，支持多种尺寸和变体" \
  --name "LoadingButton" \
  --framework react \
  --styling css-modules

# 简写
npm run harness gen -d "创建一个带有加载状态的按钮组件" -n LoadingButton
```

## 命令行用法

### 生成组件

```bash
npm run harness generate [选项]

选项:
  -d, --description <desc>   组件需求描述 (必填)
  -n, --name <name>          组件名称
  -f, --framework <fw>       框架: react | vue (默认: react)
  -l, --language <lang>      语言: typescript | javascript (默认: typescript)
  -s, --styling <style>      样式方案 (默认: css-modules)
  -t, --testing <test>       测试框架 (默认: vitest)
  --no-storybook             不生成 Storybook
  -o, --output <dir>         输出目录 (默认: ./output)
  -c, --config <path>        配置文件路径
```

### 其他命令

```bash
# 查看配置
npm run harness config

# 列出 Checkpoint
npm run harness list-checkpoints

# 清理临时文件
npm run harness clean
```

## 配置文件

创建 `harness.config.yaml` 自定义配置：

```yaml
harness:
  name: "my-component-harness"
  version: "1.0.0"

defaults:
  framework: "react"
  language: "typescript"
  styling: "styled-components"
  testing: "vitest"
  includeStorybook: true

constraints:
  codeQuality:
    maxLinesPerFunction: 50
    maxProps: 10
    requirePropTypes: true
    requireJSDoc: true
  
  testing:
    minCoverage: 90
    requiredTestCases:
      - "rendering"
      - "props"
      - "events"
      - "edgeCases"

steps:
  - id: "analyze"
    name: "需求分析"
    enabled: true
  # ... 其他步骤
```

## 生成示例

### 输入

```bash
npm run harness gen \
  -d "创建一个用户卡片组件，显示头像、姓名、邮箱和角色标签，支持点击事件" \
  -n UserCard \
  -f react \
  -s css-modules
```

### 输出

```
output/UserCard/
├── UserCard.tsx          # 组件代码
├── UserCard.module.css   # 样式文件
├── UserCard.test.tsx     # 单元测试
├── UserCard.stories.tsx  # Storybook
└── README.md             # 使用文档
```

## 项目结构

```
component-harness/
├── src/
│   ├── core/           # 核心模块
│   │   ├── config.ts   # 配置管理
│   │   ├── checkpoint.ts  # Checkpoint 机制
│   │   ├── llm.ts      # LLM 客户端
│   │   └── harness.ts  # Harness 执行引擎
│   ├── steps/          # 执行步骤
│   │   ├── analyze.ts  # 需求分析
│   │   ├── design.ts   # 组件设计
│   │   ├── implement.ts # 代码实现
│   │   ├── style.ts    # 样式生成
│   │   ├── test.ts     # 测试生成
│   │   ├── document.ts # 文档生成
│   │   └── validate.ts # 验证检查
│   ├── prompts/        # Prompt 模板
│   ├── types/          # 类型定义
│   ├── cli.ts          # CLI 入口
│   └── index.ts        # 库入口
├── harness.config.yaml # 默认配置
├── package.json
└── README.md
```

## 学习重点

本项目涵盖 Harness Engineering 的核心概念：

1. **Prompt Engineering**: 精心设计的 Prompt 模板
2. **输出解析和验证**: 结构化输出和代码质量检查
3. **Checkpoint 机制**: 持久化执行和断点续传
4. **约束设计**: 通过配置控制生成质量
5. **闭环反馈**: 验证结果反馈优化

## 开发计划

- [x] 基础 Harness 框架
- [x] React 组件生成
- [x] Checkpoint 机制
- [x] CLI 工具
- [ ] Vue 组件生成优化
- [ ] 可视化控制台
- [ ] 更多样式方案支持
- [ ] 智能测试生成增强

## License

MIT
