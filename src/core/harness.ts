/**
 * Harness 核心执行引擎
 */
import { mkdirSync, writeFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import type { LLMClient } from './llm.js';
import type { CheckpointManager } from './checkpoint.js';
import type { Checkpoint } from '../types/index.js';
import type {
  ComponentInput,
  ComponentConfig,
  HarnessConfig,
  HarnessResult,
  StepResult,
  GeneratedFile
} from '../types/index.js';
import {
  analyzeStep,
  designStep,
  implementStep,
  styleStep,
  testStep,
  documentStep,
  validateStep
} from '../steps/index.js';

export interface HarnessOptions {
  llm: LLMClient;
  checkpointManager: CheckpointManager;
  config: HarnessConfig;
  outputDir: string;
}

export class ComponentHarness {
  private llm: LLMClient;
  private checkpointManager: CheckpointManager;
  private config: HarnessConfig;
  private outputDir: string;

  constructor(options: HarnessOptions) {
    this.llm = options.llm;
    this.checkpointManager = options.checkpointManager;
    this.config = options.config;
    this.outputDir = options.outputDir;
  }

  /**
   * 执行 Harness 生成组件
   */
  async execute(input: ComponentInput): Promise<HarnessResult> {
    const executionId = this.generateExecutionId(input);
    const startTime = Date.now();
    const steps: StepResult[] = [];
    const files: GeneratedFile[] = [];

    console.log(`\n🚀 启动 Harness 执行 [${executionId}]`);
    console.log(`   组件描述: ${input.description.slice(0, 50)}...`);
    console.log('');

    // 合并配置
    const componentConfig: ComponentConfig = {
      ...this.config.defaults,
      ...input.config
    };

    try {
      // 步骤1: 需求分析
      const analysis = await this.runStep(
        executionId,
        'analyze',
        async () => analyzeStep(this.llm, input, componentConfig)
      );
      steps.push(analysis.stepResult);

      // 步骤2: 组件设计
      const design = await this.runStep(
        executionId,
        'design',
        async () => designStep(this.llm, analysis.data, input.description, componentConfig)
      );
      steps.push(design.stepResult);

      // 步骤3: 代码实现
      const implementation = await this.runStep(
        executionId,
        'implement',
        async () => implementStep(this.llm, design.data, componentConfig)
      );
      steps.push(implementation.stepResult);
      files.push(implementation.data);

      // 步骤4: 样式生成
      const styles = await this.runStep(
        executionId,
        'style',
        async () => styleStep(this.llm, design.data, implementation.data.content, componentConfig)
      );
      steps.push(styles.stepResult);
      if (styles.data) {
        files.push(styles.data);
      }

      // 步骤5: 测试生成
      const tests = await this.runStep(
        executionId,
        'test',
        async () => testStep(this.llm, design.data, implementation.data.content, componentConfig)
      );
      steps.push(tests.stepResult);
      files.push(tests.data);

      // 步骤6: 文档生成
      const docs = await this.runStep(
        executionId,
        'document',
        async () => documentStep(this.llm, design.data, implementation.data.content, componentConfig)
      );
      steps.push(docs.stepResult);
      if (docs.data.storybook) {
        files.push(docs.data.storybook);
      }
      if (docs.data.readme) {
        files.push(docs.data.readme);
      }

      // 步骤7: 验证检查
      const validation = await this.runStep(
        executionId,
        'validate',
        async () => validateStep(files, componentConfig, this.config.constraints)
      );
      steps.push(validation.stepResult);

      // 写入文件
      const outputPath = await this.writeFiles(design.data.name, files);

      const duration = Date.now() - startTime;
      const totalLines = files.reduce((sum, f) => sum + f.content.split('\n').length, 0);

      console.log('\n✅ Harness 执行完成!');
      console.log(`   输出目录: ${outputPath}`);
      console.log(`   生成文件: ${files.length} 个`);
      console.log(`   总代码行: ${totalLines} 行`);
      console.log(`   执行时间: ${(duration / 1000).toFixed(2)} 秒`);

      return {
        executionId,
        success: true,
        componentName: design.data.name,
        files,
        steps,
        summary: {
          totalFiles: files.length,
          totalLines,
          duration
        },
        outputPath
      };

    } catch (error) {
      const duration = Date.now() - startTime;

      console.error('\n❌ Harness 执行失败:', error);

      return {
        executionId,
        success: false,
        componentName: input.name || 'Unknown',
        files,
        steps,
        summary: {
          totalFiles: files.length,
          totalLines: files.reduce((sum, f) => sum + f.content.split('\n').length, 0),
          duration
        },
        outputPath: ''
      };
    }
  }

  /**
   * 运行单个步骤，带 Checkpoint 支持
   */
  private async runStep<T>(
    executionId: string,
    stepId: string,
    fn: () => Promise<T>
  ): Promise<{ data: T; stepResult: StepResult }> {
    const stepStart = Date.now();

    // 检查 Checkpoint
    const existingCheckpoint = this.checkpointManager.load(executionId, stepId);
    if (existingCheckpoint?.status === 'completed' && existingCheckpoint.output) {
      console.log(`  ⏭️  步骤 ${stepId} 已缓存，跳过执行`);
      return {
        data: existingCheckpoint.output as T,
        stepResult: {
          stepId,
          success: true,
          data: existingCheckpoint.output,
          duration: 0
        }
      };
    }

    // 创建 Checkpoint
    let checkpoint: Checkpoint = {
      executionId,
      stepId,
      status: 'in_progress',
      input: {},
      timestamp: new Date().toISOString()
    };
    this.checkpointManager.save(checkpoint);

    try {
      // 执行步骤
      const data = await fn();
      const duration = Date.now() - stepStart;

      // 保存成功 Checkpoint
      checkpoint = {
        ...checkpoint,
        status: 'completed',
        output: data,
        timestamp: new Date().toISOString()
      };
      this.checkpointManager.save(checkpoint);

      return {
        data,
        stepResult: {
          stepId,
          success: true,
          data,
          duration
        }
      };

    } catch (error) {
      const duration = Date.now() - stepStart;

      // 保存失败 Checkpoint
      checkpoint = {
        ...checkpoint,
        status: 'failed',
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      };
      this.checkpointManager.save(checkpoint);

      throw error;
    }
  }

  /**
   * 写入生成的文件
   */
  private async writeFiles(componentName: string, files: GeneratedFile[]): Promise<string> {
    const outputPath = resolve(this.outputDir, componentName);

    // 创建目录
    if (!existsSync(outputPath)) {
      mkdirSync(outputPath, { recursive: true });
    }

    // 写入文件
    for (const file of files) {
      const filePath = resolve(outputPath, file.path);
      writeFileSync(filePath, file.content, 'utf-8');
    }

    return outputPath;
  }

  /**
   * 生成执行 ID
   */
  private generateExecutionId(input: ComponentInput): string {
    const timestamp = Date.now().toString(36);
    const hash = input.description.slice(0, 10).replace(/\s+/g, '_');
    return `${hash}_${timestamp}`;
  }
}
