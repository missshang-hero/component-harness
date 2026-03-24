#!/usr/bin/env node
/**
 * 使用示例 - 演示如何以编程方式使用 Component Harness
 * 
 * 运行前请确保:
 * 1. 已设置 OPENAI_API_KEY 环境变量
 * 2. 已运行 npm install
 * 3. 已运行 npm run build
 */

import { ComponentHarness } from './dist/core/harness.js';
import { CheckpointManager } from './dist/core/checkpoint.js';
import { LLMClient } from './dist/core/llm.js';
import { loadConfig } from './dist/core/config.js';

async function main() {
  console.log('🚀 Component Harness 示例\n');

  // 检查 API Key
  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ 错误: 请设置 OPENAI_API_KEY 环境变量');
    console.log('\n示例:');
    console.log('  export OPENAI_API_KEY=sk-your-api-key');
    console.log('\n或者创建 .env 文件');
    process.exit(1);
  }

  try {
    // 初始化组件
    const config = loadConfig();
    const llm = new LLMClient({
      provider: 'openai',
      apiKey: process.env.OPENAI_API_KEY,
      modelName: 'gpt-4o-mini',
      temperature: 0.2,
      maxTokens: 4000
    });
    const checkpointManager = new CheckpointManager('./.checkpoints');

    // 创建 Harness
    const harness = new ComponentHarness({
      llm,
      checkpointManager,
      config,
      outputDir: './output'
    });

    // 定义组件需求
    const input = {
      description: '创建一个带有加载状态的按钮组件，支持多种尺寸（small, medium, large）和变体（primary, secondary, danger），点击时显示加载动画并禁用按钮',
      name: 'LoadingButton',
      config: {
        framework: 'react',
        language: 'typescript',
        styling: 'css-modules',
        testing: 'vitest',
        includeStorybook: true,
        includeTypes: true
      }
    };

    console.log('📋 组件需求:');
    console.log(`   ${input.description}\n`);
    console.log('⚙️  配置:');
    console.log(`   框架: ${input.config.framework}`);
    console.log(`   语言: ${input.config.language}`);
    console.log(`   样式: ${input.config.styling}\n`);

    // 执行生成
    const result = await harness.execute(input);

    if (result.success) {
      console.log('\n✅ 生成成功!');
      console.log(`   输出目录: ${result.outputPath}`);
      console.log(`   生成文件: ${result.summary.totalFiles} 个`);
      console.log(`   总代码行: ${result.summary.totalLines} 行`);
      console.log(`   执行时间: ${(result.summary.duration / 1000).toFixed(2)} 秒`);
    }

  } catch (error) {
    console.error('\n❌ 执行失败:', error.message);
    process.exit(1);
  }
}

main();
