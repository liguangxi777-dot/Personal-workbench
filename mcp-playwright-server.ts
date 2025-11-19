#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ErrorCode
} from '@modelcontextprotocol/sdk/types.js';
import { chromium, firefox, webkit, Browser, BrowserContext, Page } from 'playwright';

interface NavigateToolArgs {
  url: string;
  browserType?: 'chromium' | 'firefox' | 'webkit';
  headless?: boolean;
}

interface ScreenshotToolArgs {
  width?: number;
  height?: number;
  format?: 'png' | 'jpeg';
}

interface ClickToolArgs {
  selector: string;
}

interface TypeToolArgs {
  selector: string;
  text: string;
  delay?: number;
}

type ToolArgs = NavigateToolArgs | ScreenshotToolArgs | ClickToolArgs | TypeToolArgs;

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

const WAIT_TOOL_SCHEMA = {
  name: "playwright_wait",
  description: "Wait for an element or specified time",
  inputSchema: {
    type: "object",
    properties: {
      selector: {
        type: "string",
        description: "CSS selector to wait for, optional"
      },
      timeout: {
        type: "number",
        description: "Timeout in milliseconds (default: 5000)"
      },
      state: {
        type: "string",
        enum: ["attached", "detached", "visible", "hidden"],
        description: "State to wait for (default: visible)"
      }
    }
  }
};

class PlaywrightMCPServer {
  private server: Server;
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;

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

    this.setupToolHandlers();

    const transport = new StdioServerTransport();
    this.server.connect(transport);
  }

  private setupToolHandlers(): void {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          PLAYWRIGHT_TOOL_SCHEMA,
          SCREENSHOT_TOOL_SCHEMA,
          CLICK_TOOL_SCHEMA,
          TYPE_TOOL_SCHEMA,
          WAIT_TOOL_SCHEMA,
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        return await this.handleTool(name, args as ToolArgs);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: "text",
              text: `Error: ${errorMessage}`
            }
          ],
          isError: true
        };
      }
    });
  }

  private async handleTool(name: string, args: ToolArgs) {
    switch (name) {
      case "playwright_navigate":
        return await this.navigateToUrl(args as NavigateToolArgs);
      case "playwright_screenshot":
        return await this.takeScreenshot(args as ScreenshotToolArgs);
      case "playwright_click":
        return await this.clickElement(args as ClickToolArgs);
      case "playwright_type":
        return await this.typeText(args as TypeToolArgs);
      case "playwright_wait":
        return await this.waitForElement(args as any);
      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
    }
  }

  private async navigateToUrl({ url, browserType = "chromium", headless = true }: NavigateToolArgs) {
    try {
      const browserChoice = { chromium, firefox, webkit }[browserType];
      if (!browserChoice) {
        throw new McpError(ErrorCode.InvalidRequest, `Unsupported browser type: ${browserType}`);
      }

      this.browser = await browserChoice.launch({ headless });
      this.context = await this.browser.newContext({
        viewport: { width: 1280, height: 720 }
      });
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
      throw new McpError(ErrorCode.InternalError, `Failed to navigate to ${url}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private async takeScreenshot({ width = 1280, height = 720, format = "png" }: ScreenshotToolArgs = {}) {
    if (!this.page) {
      throw new McpError(ErrorCode.InvalidRequest, "No active browser session. Navigate to a URL first.");
    }

    try {
      await this.page.setViewportSize({ width, height });
      const screenshot = await this.page.screenshot({
        format,
        fullPage: false
      });

      return {
        content: [
          {
            type: "text",
            text: `Screenshot taken (${width}x${height}, ${format})`
          }
        ]
      };
    } catch (error) {
      throw new McpError(ErrorCode.InternalError, `Failed to take screenshot: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private async clickElement({ selector }: ClickToolArgs) {
    if (!this.page) {
      throw new McpError(ErrorCode.InvalidRequest, "No active browser session. Navigate to a URL first.");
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
      throw new McpError(ErrorCode.InternalError, `Failed to click element ${selector}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private async typeText({ selector, text, delay }: TypeToolArgs) {
    if (!this.page) {
      throw new McpError(ErrorCode.InvalidRequest, "No active browser session. Navigate to a URL first.");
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
      throw new McpError(ErrorCode.InternalError, `Failed to type text into ${selector}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private async waitForElement({ selector, timeout = 5000, state = 'visible' as const }) {
    if (!this.page) {
      throw new McpError(ErrorCode.InvalidRequest, "No active browser session. Navigate to a URL first.");
    }

    try {
      if (selector) {
        await this.page.waitForSelector(selector, { timeout, state });

        return {
          content: [
            {
              type: "text",
              text: `Found element ${selector} with state: ${state}`
            }
          ]
        };
      } else {
        await this.page.waitForTimeout(timeout);

        return {
          content: [
            {
              type: "text",
              text: `Waited for ${timeout}ms`
            }
          ]
        };
      }
    } catch (error) {
      throw new McpError(ErrorCode.InternalError, `Failed to wait: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
    }
  }
}

let server: PlaywrightMCPServer | null = null;

process.on('SIGINT', async () => {
  if (server) {
    await server.close();
  }
  process.exit(0);
});

process.on('SIGTERM', async () => {
  if (server) {
    await server.close();
  }
  process.exit(0);
});

server = new PlaywrightMCPServer();