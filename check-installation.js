#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * MCP Playwright 安装检查脚本
 * 验证所有依赖项和配置文件是否正确安装
 */

console.log('🔍 检查 MCP Playwright 安装状态...\n');

const checks = [
  {
    name: 'package.json 文件',
    path: './package.json',
    type: 'file'
  },
  {
    name: 'Playwright 配置文件',
    path: './playwright.config.ts',
    type: 'file'
  },
  {
    name: 'MCP 配置文件',
    path: './mcp.config.json',
    type: 'file'
  },
  {
    name: 'JavaScript MCP 服务器',
    path: './mcp-playwright-server.js',
    type: 'file'
  },
  {
    name: 'TypeScript MCP 服务器',
    path: './mcp-playwright-server.ts',
    type: 'file'
  },
  {
    name: '测试文件夹',
    path: './tests',
    type: 'directory'
  },
  {
    name: '示例文件夹',
    path: './examples',
    type: 'directory'
  },
  {
    name: 'MCP 客户端示例',
    path: './examples/mcp-client-example.js',
    type: 'file'
  },
  {
    name: 'README 文档',
    path: './README.md',
    type: 'file'
  }
];

let passedChecks = 0;
let totalChecks = checks.length;

// 检查文件和目录是否存在
console.log('📁 文件结构检查:');
checks.forEach((check) => {
  const fullPath = path.resolve(check.path);
  const exists = check.type === 'file'
    ? fs.existsSync(fullPath)
    : fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory();

  if (exists) {
    console.log(`  ✅ ${check.name}: 存在`);
    passedChecks++;
  } else {
    console.log(`  ❌ ${check.name}: 不存在`);
  }
});

// 检查 package.json 依赖
console.log('\n📦 依赖检查:');
try {
  const packageJson = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
  const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };

  const requiredDeps = [
    '@playwright/test',
    'playwright',
    '@modelcontextprotocol/sdk',
    '@anthropic-ai/sdk',
    'tsx',
    'typescript'
  ];

  requiredDeps.forEach(dep => {
    if (dependencies[dep]) {
      console.log(`  ✅ ${dep}: ${dependencies[dep]}`);
      passedChecks++;
    } else {
      console.log(`  ❌ ${dep}: 未安装`);
    }
  });
  totalChecks += requiredDeps.length;
} catch (error) {
  console.log('❌ 无法读取 package.json');
}

// 检查 Playwright 浏览器
console.log('\n🌐 浏览器检查:');
try {
  const playwright = require('playwright');
  console.log('  ✅ Playwright 模块可正常加载');
  passedChecks++;
  totalChecks++;
} catch (error) {
  console.log('  ❌ Playwright 模块加载失败');
  totalChecks++;
}

// 检查 Node.js 版本
console.log('\n⚙️  Node.js 环境:');
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
if (majorVersion >= 16) {
  console.log(`  ✅ Node.js ${nodeVersion}: 版本支持`);
  passedChecks++;
} else {
  console.log(`  ❌ Node.js ${nodeVersion}: 版本过低，建议使用 v16 或更高版本`);
}
totalChecks++;

// 总结
console.log('\n' + '='.repeat(50));
console.log(`📊 检查结果: ${passedChecks}/${totalChecks} 通过`);

if (passedChecks === totalChecks) {
  console.log('🎉 恭喜！MCP Playwright 安装完成且配置正确。');
  console.log('\n下一步:');
  console.log('  1. 运行: npm run mcp:server  启动 MCP 服务器');
  console.log('  2. 运行: npm run playwright:test  执行 Playwright 测试');
  console.log('  3. 查看: node examples/mcp-client-example.js  运行示例');
  console.log('  4. 文档: 查看 README.md 获取更多信息');
} else {
  console.log('⚠️  发现一些问题，请根据上述提示修复。');
  console.log('\n建议修复步骤:');
  console.log('  1. 运行: npm install 重新安装依赖');
  console.log('  2. 运行: npx playwright install 安装浏览器');
  console.log('  3. 检查网络连接和文件权限');
}

console.log('='.repeat(50));

// 检查文件内容
console.log('\n📋 配置概述:');
try {
  const playwrightConfig = fs.readFileSync('./playwright.config.ts', 'utf8');
  const hasBrowsers = playwrightConfig.includes('chromium') &&
                      playwrightConfig.includes('firefox') &&
                      playwrightConfig.includes('webkit');

  if (hasBrowsers) {
    console.log('  ✅ Playwright 配置包含所有主流浏览器');
  } else {
    console.log('  ⚠️  Playwright 配置可能需要调整');
  }

  const mcpConfig = fs.readFileSync('./mcp.config.json', 'utf8');
  const mcpValid = mcpConfig.includes('servers') && mcpConfig.includes('playwright');

  if (mcpValid) {
    console.log('  ✅ MCP 配置格式正确');
  } else {
    console.log('  ⚠️  MCP 配置可能需要调整');
  }
} catch (error) {
  console.log('  ❌ 无法读取配置文件');
}

console.log('\n✨ 检查完成！');