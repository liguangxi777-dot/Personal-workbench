#!/usr/bin/env node

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { CallToolRequestSchema, ListToolsRequestSchema } = require('@modelcontextprotocol/sdk/types.js');
const { chromium, firefox, webkit } = require('playwright');

const PLAYWRIGHT_TOOL_SCHEMA = {
  name: "playwright_navigate",
  description: "Navigate to a URL in a headless browser",
  inputSchema: {
    type: "object",
    properties: {
      url: {
        type: "string",
        description: "URL to navigate to"
      },
      browserType: {
        type: "string",
        enum: ["chromium", "firefox", "webkit"],
        description: "Browser type to use (default: chromium)"
      },
      headless: {
        type: "boolean",
        description: "Run browser in headless mode (default: true)"
      }
    },
    required: ["url"]
  }
};

const SCREENSHOT_TOOL_SCHEMA = {
  name: "playwright_screenshot",
  description: "Take a screenshot of the current page",
  inputSchema: {
    type: "object",
    properties: {
      width: {
        type: "number",
        description: "Screenshot width (default: 1280)"
      },
      height: {
        type: "number",
        description: "Screenshot height (default: 720)"
      },
      format: {
        type: "string",
        enum: ["png", "jpeg"],
        description: "Screenshot format (default: png)"
      }
    }
  }
};

const CLICK_TOOL_SCHEMA = {
  name: "playwright_click",
  description: "Click on an element",
  inputSchema: {
    type: "object",
    properties: {
      selector: {
        type: "string",
        description: "CSS selector of element to click"
      }
    },
    required: ["selector"]
  }
};

const TYPE_TOOL_SCHEMA = {
  name: "playwright_type",
  description: "Type text into an element",
  inputSchema: {
    type: "object",
    properties: {
      selector: {
        type: "string",
        description: "CSS selector of element to type into"
      },
      text: {
        type: "string",
        description: "Text to type"
      },
      delay: {
        type: "number",
        description: "Delay between keystrokes in milliseconds"
      }
    },
    required: ["selector", "text"]
  }
};

class PlaywrightMCPServer {
  constructor() {
    this.server = new Server(
      {
        name: "playwright-mcp-server",
        version: "0.1.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.browser = null;
    this.context = null;
    this.page = null;

    this.setupToolHandlers();

    const transport = new StdioServerTransport();
    this.server.connect(transport);
  }

  setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          PLAYWRIGHT_TOOL_SCHEMA,
          SCREENSHOT_TOOL_SCHEMA,
          CLICK_TOOL_SCHEMA,
          TYPE_TOOL_SCHEMA,
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        return await this.handleTool(name, args);
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error: ${error.message}`
            }
          ],
          isError: true
        };
      }
    });
  }

  async handleTool(name, args) {
    switch (name) {
      case "playwright_navigate":
        return await this.navigateToUrl(args);
      case "playwright_screenshot":
        return await this.takeScreenshot(args);
      case "playwright_click":
        return await this.clickElement(args);
      case "playwright_type":
        return await this.typeText(args);
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  async navigateToUrl({ url, browserType = "chromium", headless = true }) {
    try {
      const browserChoice = { chromium, firefox, webkit }[browserType];
      if (!browserChoice) {
        throw new Error(`Unsupported browser type: ${browserType}`);
      }

      this.browser = await browserChoice.launch({ headless });
      this.context = await this.browser.newContext();
      this.page = await this.context.newPage();

      await this.page.goto(url, { waitUntil: 'networkidle' });

      return {
        content: [
          {
            type: "text",
            text: `Successfully navigated to ${url} using ${browserType}`
          }
        ]
      };
    } catch (error) {
      throw new Error(`Failed to navigate to ${url}: ${error.message}`);
    }
  }

  async takeScreenshot({ width = 1280, height = 720, format = "png" } = {}) {
    if (!this.page) {
      throw new Error("No active browser session. Navigate to a URL first.");
    }

    try {
      await this.page.setViewportSize({ width, height });
      const screenshot = await this.page.screenshot({ format });

      return {
        content: [
          {
            type: "text",
            text: `Screenshot taken (${width}x${height}, ${format})`
          },
          {
            type: "image",
            data: screenshot.toString('base64'),
            mimeType: `image/${format}`
          }
        ]
      };
    } catch (error) {
      throw new Error(`Failed to take screenshot: ${error.message}`);
    }
  }

  async clickElement({ selector }) {
    if (!this.page) {
      throw new Error("No active browser session. Navigate to a URL first.");
    }

    try {
      await this.page.click(selector);

      return {
        content: [
          {
            type: "text",
            text: `Successfully clicked element: ${selector}`
          }
        ]
      };
    } catch (error) {
      throw new Error(`Failed to click element ${selector}: ${error.message}`);
    }
  }

  async typeText({ selector, text, delay }) {
    if (!this.page) {
      throw new Error("No active browser session. Navigate to a URL first.");
    }

    try {
      await this.page.type(selector, text, { delay });

      return {
        content: [
          {
            type: "text",
            text: `Successfully typed text into ${selector}`
          }
        ]
      };
    } catch (error) {
      throw new Error(`Failed to type text into ${selector}: ${error.message}`);
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
    }
  }
}

process.on('SIGINT', async () => {
  if (server && server.close) {
    await server.close();
  }
  process.exit(0);
});

const server = new PlaywrightMCPServer();