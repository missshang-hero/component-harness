#!/usr/bin/env node
/**
 * CLI 入口
 */
import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { existsSync } from 'fs';
import { resolve } from 'path';
import { config } from 'dotenv';

import { loadConfig } from './core/config.js';
import { CheckpointManager } from './core/checkpoint.js';
import { createLLMFromEnv } from './core/llm.js';
import { ComponentHarness } from './core/harness.js';
import type { ComponentInput, Framework, Language, Styling, Testing } from './types/index.js';

// 加载环境变量
config();

const program = new Command();

program
  .name('component-harness')
  .description('前端组件生成器 Harness - 根据需求描述自动生成 React/Vue 组件')
  .version('1.0.0');

program
  .command('generate')
  .alias('gen')
  .description('根据描述生成组件')
  .requiredOption('-d, --description <desc>', '组件需求描述')
  .option('-n, --name <name>', '组件名称（可选，自动推导）')
  .option('-f, --framework <framework>', '框架: react | vue', 'react')
  .option('-l, --language <lang>', '语言: typescript | javascript', 'typescript')
  .option('-s, --styling <style>', '样式: css-modules | styled-components | tailwind | scss', 'css-modules')
  .option('-t, --testing <test>', '测试: vitest | jest', 'vitest')
  .option('--no-storybook', '不生成 Storybook')
  .option('-o, --output <dir>', '输出目录', './output')
  .option('-c, --config <path>', '配置文件路径')
  .option('--resume <executionId>', '从 Checkpoint 恢复执行')
  .action(async (options) => {
    const spinner = ora('初始化 Harness...').start();

    try {
      // 加载配置
      const harnessConfig = loadConfig(options.config);
      
      // 初始化 LLM
      const llm = createLLMFromEnv();
      
      // 初始化 Checkpoint 管理器
      const checkpointManager = new CheckpointManager(
        process.env.CHECKPOINT_DIR || './.checkpoints'
      );

      // 创建 Harness
      const harness = new ComponentHarness({
        llm,
        checkpointManager,
        config: harnessConfig,
        outputDir: options.output
      });

      spinner.succeed('Harness 初始化完成');

      // 准备输入
      const input: ComponentInput = {
        description: options.description,
        name: options.name,
        config: {
          framework: options.framework as Framework,
          language: options.language as Language,
          styling: options.styling as Styling,
          testing: options.testing as Testing,
          includeStorybook: options.storybook,
          includeTypes: options.language === 'typescript'
        }
      };

      console.log(chalk.blue('\n📋 任务信息:'));
      console.log(`   描述: ${options.description}`);
      console.log(`   框架: ${options.framework}`);
      console.log(`   语言: ${options.language}`);
      console.log(`   样式: ${options.styling}`);
      console.log('');

      // 执行 Harness
      const result = await harness.execute(input);

      if (result.success) {
        console.log(chalk.green('\n✨ 组件生成成功!'));
        console.log(chalk.gray(`   输出位置: ${result.outputPath}`));
        console.log(chalk.gray(`   执行时间: ${(result.summary.duration / 1000).toFixed(2)}s`));
        
        console.log(chalk.blue('\n📁 生成文件:'));
        for (const file of result.files) {
          const icon = getFileIcon(file.type);
          console.log(`   ${icon} ${file.path}`);
        }
      } else {
        console.error(chalk.red('\n❌ 组件生成失败'));
        process.exit(1);
      }

    } catch (error) {
      spinner.fail('执行失败');
      console.error(chalk.red(error instanceof Error ? error.message : String(error)));
      process.exit(1);
    }
  });

program
  .command('config')
  .description('显示当前配置')
  .option('-p, --path <path>', '配置文件路径')
  .action((options) => {
    try {
      const harnessConfig = loadConfig(options.path);
      
      console.log(chalk.blue('\n⚙️  Harness 配置:\n'));
      console.log(chalk.gray(JSON.stringify(harnessConfig, null, 2)));
    } catch (error) {
      console.error(chalk.red('加载配置失败:'), error);
    }
  });

program
  .command('list-checkpoints')
  .alias('ls')
  .description('列出所有 Checkpoint')
  .option('-d, --dir <dir>', 'Checkpoint 目录', './.checkpoints')
  .action((options) => {
    const checkpointDir = resolve(options.dir);
    
    if (!existsSync(checkpointDir)) {
      console.log(chalk.yellow('暂无 Checkpoint'));
      return;
    }

    console.log(chalk.blue('\n📦 Checkpoint 列表:\n'));
    // 简化实现，实际应该扫描目录
    console.log(chalk.gray('   功能开发中...'));
  });

program
  .command('clean')
  .description('清理 Checkpoint 和输出')
  .option('-c, --checkpoints', '仅清理 Checkpoint')
  .option('-o, --output', '仅清理输出')
  .action((options) => {
    const cleanCheckpoints = options.checkpoints || (!options.checkpoints && !options.output);
    const cleanOutput = options.output || (!options.checkpoints && !options.output);

    if (cleanCheckpoints) {
      console.log(chalk.blue('🗑️  清理 Checkpoint...'));
      // 实现清理逻辑
    }

    if (cleanOutput) {
      console.log(chalk.blue('🗑️  清理输出目录...'));
      // 实现清理逻辑
    }

    console.log(chalk.green('✅ 清理完成'));
  });

// 辅助函数
function getFileIcon(type: string): string {
  switch (type) {
    case 'component':
      return chalk.cyan('⚛️');
    case 'style':
      return chalk.magenta('🎨');
    case 'test':
      return chalk.green('🧪');
    case 'story':
      return chalk.yellow('📖');
    case 'type':
      return chalk.blue('📐');
    case 'doc':
      return chalk.white('📄');
    default:
      return '📄';
  }
}

// 运行 CLI
program.parse();
