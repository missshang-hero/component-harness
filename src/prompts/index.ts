/**
 * Prompt 模板管理
 * 所有与 LLM 交互的 Prompt 都集中在这里
 */

import type { ComponentConfig, ComponentDesign } from '../types/index.js';

/**
 * 需求分析 Prompt
 */
export function createAnalysisPrompt(
  description: string,
  config: ComponentConfig
): { system: string; user: string } {
  const system = `You are an expert frontend component analyst. Your task is to analyze component requirements and extract key information.

You must respond with valid JSON in the following format:
{
  "componentName": "SuggestedComponentName",
  "purpose": "Brief description of what this component does",
  "keyFeatures": ["feature1", "feature2", ...],
  "targetUsers": "Who will use this component",
  "constraints": ["any specific constraints mentioned"],
  "complexity": "simple|medium|complex"
}`;

  const user = `Analyze the following component requirement:

Description: ${description}

Target Framework: ${config.framework}
Language: ${config.language}
Styling: ${config.styling}

Provide a structured analysis of this component requirement.`;

  return { system, user };
}

/**
 * 组件设计 Prompt
 */
export function createDesignPrompt(
  description: string,
  analysis: object,
  config: ComponentConfig
): { system: string; user: string } {
  const system = `You are an expert ${config.framework} component designer. Design comprehensive component specifications.

You must respond with valid JSON in the following format:
{
  "name": "ComponentName",
  "props": [
    {
      "name": "propName",
      "type": "TypeScript type",
      "required": true|false,
      "defaultValue": "default or null",
      "description": "What this prop does"
    }
  ],
  "state": [
    {
      "name": "stateName",
      "type": "TypeScript type",
      "initialValue": "initial value",
      "description": "What this state tracks"
    }
  ],
  "methods": [
    {
      "name": "methodName",
      "params": [{"name": "param", "type": "type", "description": "desc"}],
      "returnType": "return type",
      "description": "What this method does"
    }
  ],
  "events": [
    {
      "name": "onEventName",
      "payloadType": "TypeScript type for event payload",
      "description": "When this event fires"
    }
  ],
  "dependencies": ["list", "of", "external", "dependencies"]
}`;

  const user = `Design a ${config.framework} component based on:

Original Description: ${description}

Analysis: ${JSON.stringify(analysis, null, 2)}

Configuration:
- Framework: ${config.framework}
- Language: ${config.language}
- Styling: ${config.styling}

Create a detailed component design specification.`;

  return { system, user };
}

/**
 * 组件实现 Prompt
 */
export function createImplementationPrompt(
  design: ComponentDesign,
  config: ComponentConfig
): { system: string; user: string } {
  const frameworkSpecific = config.framework === 'react'
    ? 'Use React with functional components and hooks. Export the component as default.'
    : 'Use Vue 3 with Composition API. Export the component as default.';

  const stylingSpecific = getStylingInstructions(config.styling);

  const system = `You are an expert ${config.framework} developer. Write clean, production-ready component code.

Requirements:
- ${frameworkSpecific}
- ${stylingSpecific}
- Use TypeScript with proper type definitions
- Include JSDoc comments for all public APIs
- Follow best practices for accessibility (a11y)
- Make the component responsive where applicable
- Include error handling for edge cases

Output only the code, no explanations.`;

  const user = `Implement the following component design:

${JSON.stringify(design, null, 2)}

Generate the complete ${config.framework} component code.`;

  return { system, user };
}

/**
 * 样式生成 Prompt
 */
export function createStylingPrompt(
  design: ComponentDesign,
  componentCode: string,
  config: ComponentConfig
): { system: string; user: string } {
  const system = `You are an expert CSS developer. Write clean, maintainable styles.

Requirements:
${getStylingInstructions(config.styling)}
- Use CSS variables for theming support
- Follow BEM naming convention
- Include responsive breakpoints
- Support dark mode where applicable

Output only the styles, no explanations.`;

  const user = `Generate styles for the following component:

Component Design: ${JSON.stringify(design, null, 2)}

Component Code:
${componentCode}

Create the complete styles using ${config.styling}.`;

  return { system, user };
}

/**
 * 测试生成 Prompt
 */
export function createTestPrompt(
  design: ComponentDesign,
  componentCode: string,
  config: ComponentConfig
): { system: string; user: string } {
  const testFramework = config.testing === 'vitest'
    ? 'Use Vitest with @testing-library/react/vue'
    : 'Use Jest with @testing-library/react/vue';

  const system = `You are an expert frontend testing engineer. Write comprehensive test suites.

Requirements:
- ${testFramework}
- Test rendering, props, events, and edge cases
- Use descriptive test names
- Follow Arrange-Act-Assert pattern
- Include accessibility tests
- Aim for >90% coverage

Output only the test code, no explanations.`;

  const user = `Generate tests for the following component:

Component Design: ${JSON.stringify(design, null, 2)}

Component Code:
${componentCode}

Create comprehensive test cases covering:
1. Basic rendering
2. Props handling
3. User interactions
4. Edge cases
5. Accessibility`;

  return { system, user };
}

/**
 * Storybook 文档 Prompt
 */
export function createStorybookPrompt(
  design: ComponentDesign,
  componentCode: string,
  config: ComponentConfig
): { system: string; user: string } {
  const system = `You are an expert in Storybook and component documentation. Write comprehensive stories.

Requirements:
- Use Storybook CSF 3.0 format
- Include multiple stories showing different states
- Add JSDoc comments
- Include argTypes for controls
- Add play functions for interaction testing

Output only the story code, no explanations.`;

  const user = `Generate Storybook stories for:

Component Design: ${JSON.stringify(design, null, 2)}

Component Code:
${componentCode}

Create stories showing:
1. Default state
2. All props variations
3. Interactive examples`;

  return { system, user };
}

/**
 * README 生成 Prompt
 */
export function createReadmePrompt(
  design: ComponentDesign,
  config: ComponentConfig
): { system: string; user: string } {
  const system = `You are a technical writer. Create clear, concise component documentation.

Include:
- Component description
- Installation instructions
- Usage examples
- Props API documentation
- Accessibility notes

Use Markdown format.`;

  const user = `Generate README documentation for:

Component: ${design.name}
Props: ${JSON.stringify(design.props, null, 2)}
Events: ${JSON.stringify(design.events, null, 2)}

Framework: ${config.framework}
Styling: ${config.styling}

Create comprehensive documentation.`;

  return { system, user };
}

/**
 * 获取样式指令
 */
function getStylingInstructions(styling: string): string {
  switch (styling) {
    case 'css-modules':
      return 'Use CSS Modules. Import styles as classes object.';
    case 'styled-components':
      return 'Use styled-components. Create styled components with template literals.';
    case 'tailwind':
      return 'Use Tailwind CSS classes. Use className with Tailwind utility classes.';
    case 'scss':
      return 'Use SCSS. Import the .scss file.';
    default:
      return 'Use CSS Modules.';
  }
}
