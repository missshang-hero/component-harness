/**
 * 步骤5: 测试生成
 * 生成单元测试
 */
import type { LLMClient } from '../core/llm.js';
import type { ComponentConfig, ComponentDesign, GeneratedFile } from '../types/index.js';
import { createTestPrompt } from '../prompts/index.js';

export async function testStep(
  llm: LLMClient,
  design: ComponentDesign,
  componentCode: string,
  config: ComponentConfig
): Promise<GeneratedFile> {
  console.log('  🧪 生成单元测试...');

  const { system, user } = createTestPrompt(design, componentCode, config);

  const testCode = await llm.complete(system, user);

  // 清理代码块标记
  const cleanTestCode = testCode
    .replace(/```(?:ts|tsx|js|jsx)?\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();

  const extension = config.language === 'typescript' ? 'test.tsx' : 'test.jsx';

  console.log(`     ✓ 生成 ${design.name}.${extension}`);

  return {
    path: `${design.name}.${extension}`,
    content: cleanTestCode,
    type: 'test'
  };
}
