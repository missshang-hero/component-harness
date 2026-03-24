/**
 * 前端组件生成器 Harness 类型定义
 */

// 框架类型
export type Framework = 'react' | 'vue';

// 语言类型
export type Language = 'typescript' | 'javascript';

// 样式方案
export type Styling = 'css-modules' | 'styled-components' | 'tailwind' | 'scss';

// 测试框架
export type Testing = 'vitest' | 'jest';

// 组件配置
export interface ComponentConfig {
  framework: Framework;
  language: Language;
  styling: Styling;
  testing: Testing;
  includeStorybook: boolean;
  includeTypes: boolean;
}

// Harness 配置
export interface HarnessConfig {
  harness: {
    name: string;
    version: string;
    description: string;
  };
  defaults: ComponentConfig;
  constraints: ConstraintConfig;
  steps: StepConfig[];
  output: OutputConfig;
}

// 约束配置
export interface ConstraintConfig {
  codeQuality: {
    maxLinesPerFunction: number;
    maxProps: number;
    requirePropTypes: boolean;
    requireJSDoc: boolean;
  };
  naming: {
    component: string;
    files: string;
    cssModules: string;
  };
  testing: {
    minCoverage: number;
    requiredTestCases: string[];
  };
  documentation: {
    requireREADME: boolean;
    requireJSDoc: boolean;
    requireStorybook: boolean;
  };
}

// 步骤配置
export interface StepConfig {
  id: string;
  name: string;
  enabled: boolean;
}

// 输出配置
export interface OutputConfig {
  structure: 'component-folder' | 'flat';
  includeIndex: boolean;
  includeTypes: boolean;
}

// 组件需求输入
export interface ComponentInput {
  description: string;
  name?: string;
  config?: Partial<ComponentConfig>;
}

// 组件设计输出
export interface ComponentDesign {
  name: string;
  props: PropDefinition[];
  state: StateDefinition[];
  methods: MethodDefinition[];
  events: EventDefinition[];
  slots?: SlotDefinition[];  // Vue 专用
  dependencies: string[];
}

// 属性定义
export interface PropDefinition {
  name: string;
  type: string;
  required: boolean;
  defaultValue?: string;
  description: string;
}

// 状态定义
export interface StateDefinition {
  name: string;
  type: string;
  initialValue: string;
  description: string;
}

// 方法定义
export interface MethodDefinition {
  name: string;
  params: ParamDefinition[];
  returnType: string;
  description: string;
}

// 参数定义
export interface ParamDefinition {
  name: string;
  type: string;
  description: string;
}

// 事件定义
export interface EventDefinition {
  name: string;
  payloadType: string;
  description: string;
}

// 插槽定义（Vue）
export interface SlotDefinition {
  name: string;
  description: string;
  fallback?: string;
}

// 生成文件
export interface GeneratedFile {
  path: string;
  content: string;
  type: 'component' | 'style' | 'test' | 'story' | 'type' | 'index' | 'doc';
}

// 步骤结果
export interface StepResult {
  stepId: string;
  success: boolean;
  data?: unknown;
  error?: string;
  duration: number;
}

// Harness 执行结果
export interface HarnessResult {
  executionId: string;
  success: boolean;
  componentName: string;
  files: GeneratedFile[];
  steps: StepResult[];
  summary: {
    totalFiles: number;
    totalLines: number;
    testCoverage?: number;
    duration: number;
  };
  outputPath: string;
}

// Checkpoint 数据
export interface Checkpoint {
  executionId: string;
  stepId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  input: unknown;
  output?: unknown;
  error?: string;
  timestamp: string;
}

// 验证结果
export interface ValidationResult {
  valid: boolean;
  violations: Violation[];
}

// 违规项
export interface Violation {
  rule: string;
  message: string;
  severity: 'error' | 'warning';
  file?: string;
  line?: number;
}
