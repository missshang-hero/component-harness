/**
 * 步骤6: 文档生成
 * 生成 Storybook 和 README
 */
import type { LLMClient } from '../core/llm.js';
import type { ComponentConfig, ComponentDesign, GeneratedFile } from '../types/index.js';
import { createStorybookPrompt, createReadmePrompt } from '../prompts/index.js';

export interface DocumentResult {
  storybook?: GeneratedFile;
  readme?: GeneratedFile;
}

export async function documentStep(
  llm: LLMClient,
  design: ComponentDesign,
  componentCode: string,
  config: ComponentConfig
): Promise<DocumentResult> {
  console.log('  📝 生成文档...');

  const result: DocumentResult = {};

  // 生成 Storybook
  if (config.includeStorybook) {
    const { system, user } = createStorybookPrompt(design, componentCode, config);
    const storyCode = await llm.complete(system, user);

    const cleanStoryCode = storyCode
      .replace(/```(?:ts|tsx|js|jsx)?\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    result.storybook = {
      path: `${design.name}.stories.tsx`,
      content: cleanStoryCode,
      type: 'story'
    };

    console.log(`     ✓ 生成 ${design.name}.stories.tsx`);
  }

  // 生成 README
  const { system: readmeSystem, user: readmeUser } = createReadmePrompt(design, config);
  const readmeContent = await llm.complete(readmeSystem, readmeUser);

  const cleanReadme = readmeContent
    .replace(/```markdown\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();

  result.readme = {
    path: 'README.md',
    content: cleanReadme,
    type: 'doc'
  };

  console.log(`     ✓ 生成 README.md`);

  return result;
}
