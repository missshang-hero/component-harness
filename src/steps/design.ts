/**
 * 步骤2: 组件设计
 * 基于分析结果设计组件结构
 */
import type { LLMClient } from '../core/llm.js';
import type { ComponentConfig, ComponentDesign } from '../types/index.js';
import { createDesignPrompt } from '../prompts/index.js';
import type { AnalysisResult } from './analyze.js';

export async function designStep(
  llm: LLMClient,
  analysis: AnalysisResult,
  description: string,
  config: ComponentConfig
): Promise<ComponentDesign> {
  console.log('  🎨 设计组件结构...');

  const { system, user } = createDesignPrompt(description, analysis, config);

  const design = await llm.generateJSON<ComponentDesign>(system, user);

  // 确保名称一致
  design.name = analysis.componentName;

  console.log(`     ✓ Props: ${design.props.length} 个`);
  console.log(`     ✓ State: ${design.state.length} 个`);
  console.log(`     ✓ Methods: ${design.methods.length} 个`);
  console.log(`     ✓ Events: ${design.events.length} 个`);

  if (design.dependencies.length > 0) {
    console.log(`     ✓ 依赖: ${design.dependencies.join(', ')}`);
  }

  return design;
}
