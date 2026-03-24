/**
 * 步骤1: 需求分析
 * 分析用户输入，提取关键信息
 */
import type { LLMClient } from '../core/llm.js';
import type { ComponentConfig, ComponentInput } from '../types/index.js';
import { createAnalysisPrompt } from '../prompts/index.js';

export interface AnalysisResult {
  componentName: string;
  purpose: string;
  keyFeatures: string[];
  targetUsers: string;
  constraints: string[];
  complexity: 'simple' | 'medium' | 'complex';
}

export async function analyzeStep(
  llm: LLMClient,
  input: ComponentInput,
  config: ComponentConfig
): Promise<AnalysisResult> {
  console.log('  🔍 分析组件需求...');

  const { system, user } = createAnalysisPrompt(input.description, config);

  const result = await llm.generateJSON<AnalysisResult>(system, user);

  // 如果用户指定了名称，使用用户指定的
  if (input.name) {
    result.componentName = input.name;
  }

  console.log(`     ✓ 组件名称: ${result.componentName}`);
  console.log(`     ✓ 复杂度: ${result.complexity}`);
  console.log(`     ✓ 关键特性: ${result.keyFeatures.length} 个`);

  return result;
}
