/**
 * 步骤3: 代码实现
 * 生成组件代码
 */
import type { LLMClient } from '../core/llm.js';
import type { ComponentConfig, ComponentDesign, GeneratedFile } from '../types/index.js';
import { createImplementationPrompt } from '../prompts/index.js';

export async function implementStep(
  llm: LLMClient,
  design: ComponentDesign,
  config: ComponentConfig
): Promise<GeneratedFile> {
  console.log('  💻 生成组件代码...');

  const { system, user } = createImplementationPrompt(design, config);

  const code = await llm.complete(system, user);

  // 清理代码块标记
  const cleanCode = code
    .replace(/```(?:tsx?|jsx?|vue)?\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();

  const extension = config.framework === 'react'
    ? config.language === 'typescript' ? 'tsx' : 'jsx'
    : 'vue';

  console.log(`     ✓ 生成 ${design.name}.${extension}`);

  return {
    path: `${design.name}.${extension}`,
    content: cleanCode,
    type: 'component'
  };
}
