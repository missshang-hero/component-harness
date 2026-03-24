/**
 * 前端组件生成器 Harness
 * 
 * 根据需求描述自动生成 React/Vue 组件
 * 包括组件代码、样式、测试和文档
 */

// 核心模块
export { loadConfig, mergeComponentConfig } from './core/config.js';
export { CheckpointManager, CheckpointContext } from './core/checkpoint.js';
export { LLMClient, createLLMFromEnv } from './core/llm.js';
export { ComponentHarness } from './core/harness.js';

// 步骤模块
export {
  analyzeStep,
  designStep,
  implementStep,
  styleStep,
  testStep,
  documentStep,
  validateStep
} from './steps/index.js';

// Prompt 模块
export {
  createAnalysisPrompt,
  createDesignPrompt,
  createImplementationPrompt,
  createStylingPrompt,
  createTestPrompt,
  createStorybookPrompt,
  createReadmePrompt
} from './prompts/index.js';

// 类型定义
export type {
  Framework,
  Language,
  Styling,
  Testing,
  ComponentConfig,
  HarnessConfig,
  ConstraintConfig,
  StepConfig,
  OutputConfig,
  ComponentInput,
  ComponentDesign,
  PropDefinition,
  StateDefinition,
  MethodDefinition,
  ParamDefinition,
  EventDefinition,
  SlotDefinition,
  GeneratedFile,
  StepResult,
  HarnessResult,
  Checkpoint,
  ValidationResult,
  Violation
} from './types/index.js';

// 版本
export const VERSION = '1.0.0';
