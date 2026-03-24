/**
 * 配置管理模块
 */
import { readFileSync } from 'fs';
import { resolve } from 'path';
import yaml from 'js-yaml';
import type { HarnessConfig, ComponentConfig } from '../types/index.js';

const DEFAULT_CONFIG: HarnessConfig = {
  harness: {
    name: 'frontend-component-harness',
    version: '1.0.0',
    description: '根据需求描述自动生成前端组件'
  },
  defaults: {
    framework: 'react',
    language: 'typescript',
    styling: 'css-modules',
    testing: 'vitest',
    includeStorybook: true,
    includeTypes: true
  },
  constraints: {
    codeQuality: {
      maxLinesPerFunction: 50,
      maxProps: 10,
      requirePropTypes: true,
      requireJSDoc: true
    },
    naming: {
      component: 'PascalCase',
      files: 'PascalCase',
      cssModules: 'camelCase'
    },
    testing: {
      minCoverage: 80,
      requiredTestCases: ['rendering', 'props', 'events', 'edgeCases']
    },
    documentation: {
      requireREADME: true,
      requireJSDoc: true,
      requireStorybook: true
    }
  },
  steps: [
    { id: 'analyze', name: '需求分析', enabled: true },
    { id: 'design', name: '组件设计', enabled: true },
    { id: 'implement', name: '代码实现', enabled: true },
    { id: 'style', name: '样式生成', enabled: true },
    { id: 'test', name: '测试生成', enabled: true },
    { id: 'document', name: '文档生成', enabled: true },
    { id: 'validate', name: '验证检查', enabled: true }
  ],
  output: {
    structure: 'component-folder',
    includeIndex: true,
    includeTypes: true
  }
};

/**
 * 加载配置文件
 */
export function loadConfig(configPath?: string): HarnessConfig {
  const paths = [
    configPath,
    './harness.config.yaml',
    './harness.config.yml',
    './.harness/config.yaml'
  ].filter(Boolean) as string[];

  for (const path of paths) {
    try {
      const fullPath = resolve(path);
      const content = readFileSync(fullPath, 'utf-8');
      const userConfig = yaml.load(content) as Partial<HarnessConfig>;
      return mergeConfig(DEFAULT_CONFIG, userConfig);
    } catch {
      continue;
    }
  }

  return DEFAULT_CONFIG;
}

/**
 * 合并配置
 */
function mergeConfig(
  defaultConfig: HarnessConfig,
  userConfig: Partial<HarnessConfig>
): HarnessConfig {
  return {
    harness: { ...defaultConfig.harness, ...userConfig.harness },
    defaults: { ...defaultConfig.defaults, ...userConfig.defaults },
    constraints: {
      codeQuality: { ...defaultConfig.constraints.codeQuality, ...userConfig.constraints?.codeQuality },
      naming: { ...defaultConfig.constraints.naming, ...userConfig.constraints?.naming },
      testing: { ...defaultConfig.constraints.testing, ...userConfig.constraints?.testing },
      documentation: { ...defaultConfig.constraints.documentation, ...userConfig.constraints?.documentation }
    },
    steps: userConfig.steps || defaultConfig.steps,
    output: { ...defaultConfig.output, ...userConfig.output }
  };
}

/**
 * 获取启用的步骤
 */
export function getEnabledSteps(config: HarnessConfig): string[] {
  return config.steps.filter(step => step.enabled).map(step => step.id);
}

/**
 * 合并组件配置
 */
export function mergeComponentConfig(
  defaults: ComponentConfig,
  overrides?: Partial<ComponentConfig>
): ComponentConfig {
  return {
    framework: overrides?.framework || defaults.framework,
    language: overrides?.language || defaults.language,
    styling: overrides?.styling || defaults.styling,
    testing: overrides?.testing || defaults.testing,
    includeStorybook: overrides?.includeStorybook ?? defaults.includeStorybook,
    includeTypes: overrides?.includeTypes ?? defaults.includeTypes
  };
}
