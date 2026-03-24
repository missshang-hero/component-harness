/**
 * Checkpoint 持久化执行模块
 * 实现 Harness 步骤的断点续传能力
 */
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import type { Checkpoint } from '../types/index.js';

export class CheckpointManager {
  private checkpointDir: string;

  constructor(checkpointDir: string = './.checkpoints') {
    this.checkpointDir = resolve(checkpointDir);
    this.ensureDirectory();
  }

  /**
   * 确保目录存在
   */
  private ensureDirectory(): void {
    if (!existsSync(this.checkpointDir)) {
      mkdirSync(this.checkpointDir, { recursive: true });
    }
  }

  /**
   * 获取 Checkpoint 文件路径
   */
  private getCheckpointPath(executionId: string, stepId: string): string {
    return resolve(this.checkpointDir, `${executionId}_${stepId}.json`);
  }

  /**
   * 保存 Checkpoint
   */
  save(checkpoint: Checkpoint): void {
    const path = this.getCheckpointPath(checkpoint.executionId, checkpoint.stepId);
    
    // 确保目录存在
    const dir = dirname(path);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }

    writeFileSync(path, JSON.stringify(checkpoint, null, 2), 'utf-8');
  }

  /**
   * 加载 Checkpoint
   */
  load(executionId: string, stepId: string): Checkpoint | null {
    const path = this.getCheckpointPath(executionId, stepId);
    
    if (!existsSync(path)) {
      return null;
    }

    try {
      const content = readFileSync(path, 'utf-8');
      return JSON.parse(content) as Checkpoint;
    } catch (error) {
      console.warn(`Failed to load checkpoint for ${executionId}/${stepId}:`, error);
      return null;
    }
  }

  /**
   * 检查步骤是否已完成
   */
  isStepCompleted(executionId: string, stepId: string): boolean {
    const checkpoint = this.load(executionId, stepId);
    return checkpoint?.status === 'completed';
  }

  /**
   * 获取已完成的步骤输出
   */
  getStepOutput<T>(executionId: string, stepId: string): T | null {
    const checkpoint = this.load(executionId, stepId);
    if (checkpoint?.status === 'completed' && checkpoint.output) {
      return checkpoint.output as T;
    }
    return null;
  }

  /**
   * 列出执行的所有 Checkpoints
   */
  listExecutionCheckpoints(executionId: string): Checkpoint[] {
    // 简化实现：实际应该扫描目录
    return [];
  }

  /**
   * 清除执行的所有 Checkpoints
   */
  clearExecution(executionId: string): void {
    // 简化实现
  }

  /**
   * 创建初始 Checkpoint
   */
  createCheckpoint(
    executionId: string,
    stepId: string,
    input: unknown
  ): Checkpoint {
    return {
      executionId,
      stepId,
      status: 'pending',
      input,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Checkpoint 执行上下文
 * 用于包装步骤执行，自动处理 Checkpoint
 */
export class CheckpointContext<TInput, TOutput> {
  constructor(
    private manager: CheckpointManager,
    private executionId: string,
    private stepId: string
  ) {}

  /**
   * 执行步骤，带 Checkpoint 支持
   */
  async execute(
    input: TInput,
    fn: (input: TInput) => Promise<TOutput>
  ): Promise<TOutput> {
    // 检查是否已有完成的 Checkpoint
    const existing = this.manager.load(this.executionId, this.stepId);
    if (existing?.status === 'completed' && existing.output) {
      console.log(`  ⏭️  步骤 ${this.stepId} 已缓存，跳过执行`);
      return existing.output as TOutput;
    }

    // 创建新的 Checkpoint
    const checkpoint = this.manager.createCheckpoint(
      this.executionId,
      this.stepId,
      input
    );
    checkpoint.status = 'in_progress';
    this.manager.save(checkpoint);

    try {
      // 执行步骤
      const output = await fn(input);

      // 保存成功结果
      checkpoint.status = 'completed';
      checkpoint.output = output;
      checkpoint.timestamp = new Date().toISOString();
      this.manager.save(checkpoint);

      return output;
    } catch (error) {
      // 保存失败状态
      checkpoint.status = 'failed';
      checkpoint.error = error instanceof Error ? error.message : String(error);
      checkpoint.timestamp = new Date().toISOString();
      this.manager.save(checkpoint);

      throw error;
    }
  }
}
