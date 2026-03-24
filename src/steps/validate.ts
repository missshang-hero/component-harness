/**
 * 步骤7: 验证检查
 * 验证生成的代码是否符合约束
 */
import type { ComponentConfig, GeneratedFile, ValidationResult, Violation } from '../types/index.js';
import type { ConstraintConfig } from '../types/index.js';

export function validateStep(
  files: GeneratedFile[],
  config: ComponentConfig,
  constraints: ConstraintConfig
): ValidationResult {
  console.log('  ✅ 验证代码质量...');

  const violations: Violation[] = [];

  for (const file of files) {
    if (file.type === 'component') {
      // 检查代码行数
      const lines = file.content.split('\n').length;
      if (lines > constraints.codeQuality.maxLinesPerFunction * 3) {
        violations.push({
          rule: 'max-file-length',
          message: `文件 ${file.path} 过长 (${lines} 行)，建议拆分为更小的组件`,
          severity: 'warning',
          file: file.path
        });
      }

      // 检查 Props 数量
      const propsMatch = file.content.match(/interface\s+\w*Props\s*\{[\s\S]*?\}/);
      if (propsMatch) {
        const propsCount = (propsMatch[0].match(/\w+\??\s*:/g) || []).length;
        if (propsCount > constraints.codeQuality.maxProps) {
          violations.push({
            rule: 'max-props',
            message: `Props 数量 (${propsCount}) 超过限制 (${constraints.codeQuality.maxProps})`,
            severity: 'warning',
            file: file.path
          });
        }
      }

      // 检查 JSDoc
      if (constraints.codeQuality.requireJSDoc) {
        const hasJSDoc = file.content.includes('/**') && file.content.includes('*/');
        if (!hasJSDoc) {
          violations.push({
            rule: 'missing-jsdoc',
            message: `文件 ${file.path} 缺少 JSDoc 注释`,
            severity: 'warning',
            file: file.path
          });
        }
      }

      // 检查硬编码密钥
      const secretPatterns = [
        /api[_-]?key\s*[=:]\s*["']\w+["']/i,
        /password\s*[=:]\s*["']\w+["']/i,
        /secret\s*[=:]\s*["']\w+["']/i,
        /token\s*[=:]\s*["']\w+["']/i
      ];

      for (const pattern of secretPatterns) {
        if (pattern.test(file.content)) {
          violations.push({
            rule: 'hardcoded-secret',
            message: `文件 ${file.path} 可能包含硬编码密钥`,
            severity: 'error',
            file: file.path
          });
          break;
        }
      }
    }

    if (file.type === 'test') {
      // 检查测试文件是否包含基本测试
      const requiredTests = constraints.testing.requiredTestCases;
      const testContent = file.content.toLowerCase();

      for (const testType of requiredTests) {
        const hasTest = testContent.includes(testType.toLowerCase()) ||
                       testContent.includes('it(') ||
                       testContent.includes('test(');
        if (!hasTest) {
          violations.push({
            rule: 'missing-test-type',
            message: `测试文件可能缺少 ${testType} 类型的测试`,
            severity: 'warning',
            file: file.path
          });
        }
      }
    }
  }

  const valid = !violations.some(v => v.severity === 'error');

  console.log(`     ✓ 发现 ${violations.length} 个问题`);
  for (const v of violations) {
    const icon = v.severity === 'error' ? '❌' : '⚠️';
    console.log(`       ${icon} ${v.message}`);
  }

  return { valid, violations };
}
