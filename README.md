# MCP Playwright Integration

这是一个集成了MCP (Model Context Protocol) 和 Playwright 的项目。通过这个集成，您可以通过自然语言控制浏览器进行自动化测试、网站交互和数据抓取。

## 功能特性

- **浏览器自动化**: 使用 Playwright 控制浏览器 (Chrome/Firefox/Safari)
- **MCP 集成**: 通过 Model Context Protocol 提供标准化的 AI 工具接口
- **自然语言控制**: 支持通过自然语言命令执行浏览器操作
- **截图功能**: 获取网页截图用于分析
- **表单交互**: 自动填写和提交表单
- **元素查找与点击**: 精准定位页面元素并交互

## 安装

所有必要的依赖项已经安装完成：

✅ **已安装的依赖项**:
- `@playwright/test` - Playwright 测试框架
- `playwright` - Playwright 浏览器自动化
- `@modelcontextprotocol/sdk` - MCP SDK
- `@anthropic-ai/sdk` - Anthropic AI SDK
- `tsx` - TypeScript 执行环境

✅ **已创建的配置文件**:
- `playwright.config.ts` - Playwright 配置文件
- `mcp.config.json` - MCP 配置文件
- `mcp-playwright-server.js` - MCP Playwright 服务器（JavaScript）
- `mcp-playwright-server.ts` - MCP Playwright 服务器（TypeScript）

## 快速开始

### 1. 启动 MCP Playwright 服务器

#### JavaScript 版本:
```bash
npm run mcp:server
# 或使用 npx
node mcp-playwright-server.js
```

#### TypeScript 版本:`npx tsx mcp-playwright-server.ts`

```bash
npm run mcp:server:ts
# 或使用 npx
```

### 2. 运行 Playwright 测试

```bash
# 运行所有测试
npm run playwright:test

# 查看测试报告
npm run playwright:report
```

### 3. 使用示例客户端

```bash
node examples/mcp-client-example.js
```

## 可用工具

MCP Playwright 服务器提供了以下工具：

1. **playwright_navigate** - 导航到URL
   - 参数: `url`, `browserType`(chromium/firefox/webkit), `headless`

2. **playwright_screenshot** - 截取屏幕截图
   - 参数: `width`, `height`, `format`(png/jpeg)

3. **playwright_click** - 点击元素
   - 参数: `selector`(CSS选择器)

4. **playwright_type** - 在元素中输入文本
   - 参数: `selector`, `text`, `delay`

5. **playwright_wait** - 等待元素或延迟
   - 参数: `selector`, `timeout`, `state`

## 使用示例

### 测试网站导航

```javascript
const client = new MCPPlaywrightClient();
await client.connect();
await client.navigateToUrl('https://example.com');
await client.takeScreenshot();
await client.close();
```

### 表单交互

```javascript
await client.navigateToUrl('https://example-form.com');
await client.typeText('#name', '张三');
await client.typeText('#email', 'zhangsan@example.com');
await client.clickElement('#submit-button');
await client.waitForElement({ selector: '.success-message' });
```

### 等化测试

```javascript
await client.testWebsiteNavigation('https://example.com', [
  { action: 'click', selector: '#login-button' },
  { action: 'wait', selector: '#login-form', timeout: 5000 },
  { action: 'type', selector: '#username', text: 'user123' },
  { action: 'type', selector: '#password', text: 'pass456' },
  { action: 'click', selector: '#submit-login' },
  { action: 'wait', selector: '.dashboard', timeout: 10000 },
  { action: 'screenshot', filename: 'dashboard.png' }
]);
```

## 项目结构

```
.
├── examples/                    # 示例代码
│   └── mcp-client-example.js    # MCP 客户端示例
├── tests/                       # Playwright 测试文件
│   └── mcp-playwright.spec.ts   # 集成测试
├── mcp-playwright-server.js     # JavaScript 服务器版本
├── mcp-playwright-server.ts     # TypeScript 服务器版本
├── playwright.config.ts         # Playwright 配置
├── package.json                 # 项目配置
└── README.md                    # 本文件
```

## 支持的浏览器

- Chrome/Chromium (无界面或正常模式)
- Firefox (无界面或正常模式)
- Safari/WebKit (无界面或正常模式)

## 高级配置

在 `playwright.config.ts` 中可以配置：

- 测试目录和匹配模式
- 并行测试选项
- 重试策略
- 浏览器配置
- Web 服务器设置

## 故障排除

### 常见问题

1. **浏览器安装失败**
   - 确保网络连接正常
   - 尝试手动安装: `npx playwright install`

2. **MCP 服务器连接失败**
   - 检查服务器是否正在运行
   - 确认端口未被占用

3. **权限问题**
   - 确保有权限运行浏览器
   - 检查文件系统权限

### 调试模式

运行服务器时添加调试信息：
```bash
DEBUG=mcp:* npx tsx mcp-playwright-server.ts
```

## 进体验步骤

1. **探索不同网站**: 使用示例客户端测试不同网站
2. **创建自定义测试**: 基于示例创建自己的测试脚本
3. **AI 集成**: 与 Claude 或其他 LLM 结合使用，实现自然语言驱动的自动化测试

## 获取更多帮助

- [Playwright 文栏](https://playwright.dev/docs/intro)
- [Model Context Protocol 文栏](https://modelcontextprotocol.io/)
- 查看 `examples/` 目录中的示例代码

---

如有问题，请检查控制台输出或查看项目文档。祝您使用愉快！