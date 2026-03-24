/**
 * 步骤4: 样式生成
 * 生成组件样式
 */
import type { LLMClient } from '../core/llm.js';
import type { ComponentConfig, ComponentDesign, GeneratedFile } from '../types/index.js';
import { createStylingPrompt } from '../prompts/index.js';

export async function styleStep(
  llm: LLMClient,
  design: ComponentDesign,
  componentCode: string,
  config: ComponentConfig
): Promise<GeneratedFile | null> {
  // Tailwind 不需要单独样式文件
  if (config.styling === 'tailwind') {
    console.log('  🎨 使用 Tailwind CSS，跳过样式文件生成');
    return null;
  }

  console.log('  🎨 生成组件样式...');

  const { system, user } = createStylingPrompt(design, componentCode, config);

  const styles = await llm.complete(system, user);

  // 清理代码块标记
  const cleanStyles = styles
    .replace(/```(?:css|scss)?\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();

  let extension: string;
  switch (config.styling) {
    case 'scss':
      extension = 'scss';
      break;
    case 'styled-components':
      extension = 'ts'; // styled-components 在组件文件中
      return null; // 样式在组件文件内，不单独生成
    default:
      extension = 'module.css';
  }

  console.log(`     ✓ 生成 ${design.name}.${extension}`);

  return {
    path: `${design.name}.${extension}`,
    content: cleanStyles,
    type: 'style'
  };
}
