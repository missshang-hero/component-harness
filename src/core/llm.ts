/**
 * LLM 客户端模块
 * 封装 LangChain 调用，提供统一的接口
 */
import { ChatOpenAI } from '@langchain/openai';
import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { HumanMessage, SystemMessage, AIMessage } from '@langchain/core/messages';

export interface LLMConfig {
  provider: 'openai' | 'anthropic';
  apiKey: string;
  modelName?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class LLMClient {
  private model: BaseChatModel;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.model = this.createModel(config);
  }

  /**
   * 创建模型实例
   */
  private createModel(config: LLMConfig): BaseChatModel {
    const commonOptions = {
      modelName: config.modelName,
      temperature: config.temperature ?? 0.2,
      maxTokens: config.maxTokens ?? 4000
    };

    switch (config.provider) {
      case 'openai':
        return new ChatOpenAI({
          ...commonOptions,
          openAIApiKey: config.apiKey,
          modelName: config.modelName || 'gpt-4o'
        });

      case 'anthropic':
        // Anthropic 支持需要单独安装 @langchain/anthropic
        throw new Error('Anthropic support requires @langchain/anthropic package. Please install it separately.');

      default:
        throw new Error(`Unsupported provider: ${config.provider}`);
    }
  }

  /**
   * 发送消息并获取回复
   */
  async chat(messages: Message[]): Promise<string> {
    const langchainMessages = messages.map(msg => {
      switch (msg.role) {
        case 'system':
          return new SystemMessage(msg.content);
        case 'user':
          return new HumanMessage(msg.content);
        case 'assistant':
          return new AIMessage(msg.content);
        default:
          throw new Error(`Unknown message role: ${msg.role}`);
      }
    });

    const response = await this.model.invoke(langchainMessages);
    return response.content as string;
  }

  /**
   * 简单的单轮对话
   */
  async complete(systemPrompt: string, userPrompt: string): Promise<string> {
    return this.chat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ]);
  }

  /**
   * 生成结构化输出（使用 JSON 模式）
   */
  async generateJSON<T>(
    systemPrompt: string,
    userPrompt: string,
    schema?: object
  ): Promise<T> {
    const jsonSystemPrompt = `${systemPrompt}\n\nYou must respond with valid JSON only. Do not include any markdown formatting or explanation.`;
    
    const response = await this.complete(jsonSystemPrompt, userPrompt);
    
    // 清理可能的 markdown 代码块
    const cleanJson = response
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    try {
      return JSON.parse(cleanJson) as T;
    } catch (error) {
      console.error('Failed to parse JSON response:', response);
      throw new Error(`Invalid JSON response: ${error}`);
    }
  }

  /**
   * 流式生成（用于实时显示）
   */
  async *stream(
    systemPrompt: string,
    userPrompt: string
  ): AsyncGenerator<string> {
    const messages = [
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt)
    ];

    const stream = await this.model.stream(messages);

    for await (const chunk of stream) {
      yield chunk.content as string;
    }
  }
}

/**
 * 从环境变量创建 LLM 客户端
 */
export function createLLMFromEnv(): LLMClient {
  const openaiKey = process.env.OPENAI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;

  if (openaiKey) {
    return new LLMClient({
      provider: 'openai',
      apiKey: openaiKey,
      modelName: process.env.MODEL_NAME || 'gpt-4o',
      temperature: parseFloat(process.env.TEMPERATURE || '0.2'),
      maxTokens: parseInt(process.env.MAX_TOKENS || '4000', 10)
    });
  }

  if (anthropicKey) {
    return new LLMClient({
      provider: 'anthropic',
      apiKey: anthropicKey,
      modelName: process.env.MODEL_NAME || 'claude-3-5-sonnet-20241022',
      temperature: parseFloat(process.env.TEMPERATURE || '0.2'),
      maxTokens: parseInt(process.env.MAX_TOKENS || '4000', 10)
    });
  }

  throw new Error(
    'No API key found. Please set OPENAI_API_KEY or ANTHROPIC_API_KEY environment variable.'
  );
}
