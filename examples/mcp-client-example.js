$ npx tsx mcp-playwright-server.ts
#!/usr/bin/env node

const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');

/**
 * MCP Playwright Server Client Example
 *
 * This example demonstrates how to use the MCP Playwright Server
 * to control a browser programmatically through natural language commands.
 */

class MCPPlaywrightClient {
  constructor() {
    this.client = null;
    this.transport = null;
  }

  async connect() {
    console.log('Connecting to MCP Playwright server...');

    // Create transport connection to the MCP Playwright server
    this.transport = new StdioClientTransport({
      command: 'npx',
      args: ['tsx', 'mcp-playwright-server.ts']
    });

    this.client = new Client(
      {
        name: 'mcp-playwright-client',
        version: '1.0.0',
      },
      {
        capabilities: {},
      }
    );

    await this.client.connect(this.transport);
    console.log('Connected to MCP Playwright server');
  }

  async listTools() {
    const response = await this.client.listTools();
    console.log('Available tools:', response.tools.map(tool => tool.name));
    return response.tools;
  }

  async navigateToUrl(url, options = {}) {
    const { browserType = 'chromium', headless = true } = options;

    console.log(`Navigating to: ${url}`);

    const result = await this.client.callTool('playwright_navigate', {
      url,
      browserType,
      headless
    });

    console.log('Navigation result:', result.content[0].text);
    return result;
  }

  async takeScreenshot(options = {}) {
    const { width = 1280, height = 720, format = 'png' } = options;

    console.log(`Taking screenshot (${width}x${height}, ${format})`);

    const result = await this.client.callTool('playwright_screenshot', {
      width,
      height,
      format
    });

    console.log('Screenshot result:', result.content[0].text);
    return result;
  }

  async clickElement(selector) {
    console.log(`Clicking element: ${selector}`);

    const result = await this.client.callTool('playwright_click', {
      selector
    });

    console.log('Click result:', result.content[0].text);
    return result;
  }

  async typeText(selector, text, delay) {
    console.log(`Typing text into ${selector}: ${text}`);

    const args = { selector, text };
    if (delay !== undefined) {
      args.delay = delay;
    }

    const result = await this.client.callTool('playwright_type', args);

    console.log('Type result:', result.content[0].text);
    return result;
  }

  async waitForElement(options = {}) {
    const { selector, timeout = 5000, state = 'visible' } = options;

    if (selector) {
      console.log(`Waiting for element: ${selector} (state: ${state})`);
    } else {
      console.log(`Waiting for ${timeout}ms`);
    }

    const result = await this.client.callTool('playwright_wait', {
      selector,
      timeout,
      state
    });

    console.log('Wait result:', result.content[0].text);
    return result;
  }

  async close() {
    if (this.client) {
      await this.client.close();
    }
    if (this.transport) {
      await this.transport.close();
    }
    console.log('Disconnected from MCP Playwright server');
  }

  /**
   * Example usage: Search on Google
   */
  async searchOnGoogle(searchQuery) {
    console.log(`\n=== Searching on Google for: "${searchQuery}" ===`);

    // Navigate to Google
    await this.navigateToUrl('https://www.google.com');

    // Wait for search box to be visible
    await this.waitForElement({ selector: 'input[name="q"]' });

    // Type search query
    await this.typeText('input[name="q"]', searchQuery);

    // Click search button or press Enter
    await this.typeText('input[name="q"]', '\n'); // Press Enter

    // Wait for results to load
    await this.waitForElement({ selector: '#search' });

    // Take screenshot
    await this.takeScreenshot({ filename: 'google-search-results.png' });
  }

  /**
   * Example usage: Test a website navigation
   */
  async testWebsiteNavigation(url, navigationSteps) {
    console.log(`\n=== Testing website: ${url} ===`);

    // Navigate to website
    await this.navigateToUrl(url);

    // Take initial screenshot
    await this.takeScreenshot({ filename: 'homepage.png' });

    // Execute navigation steps
    for (const step of navigationSteps) {
      switch (step.action) {
        case 'click':
          await this.clickElement(step.selector);
          break;
        case 'type':
          await this.typeText(step.selector, step.text, step.delay);
          break;
        case 'wait':
          await this.waitForElement({ selector: step.selector, timeout: step.timeout });
          break;
        case 'screenshot':
          await this.takeScreenshot({ filename: step.filename });
          break;
      }

      // Wait a bit between steps
      await this.waitForElement({ timeout: 1000 });
    }
  }
}

/**
 * Main function demonstrating MCP Playwright client usage
 */
async function main() {
  const client = new MCPPlaywrightClient();

  try {
    // Connect to server
    await client.connect();

    // List available tools
    const tools = await client.listTools();

    // Example 1: Simple navigation and screenshot
    console.log('\n=== Example 1: Simple navigation ===');
    await client.navigateToUrl('https://example.com');
    await client.takeScreenshot({ filename: 'example-homepage.png' });

    // Example 2: Form interaction (simple example)
    console.log('\n=== Example 2: Form interaction ===');
    await client.navigateToUrl('https://httpbin.org/forms/post');
    await client.typeText('input[name="custname"]', 'Test Customer');
    await client.typeText('textarea[name="comments"]', 'This is a test comment');
    await client.takeScreenshot({ filename: 'filled-form.png' });

    // Example 3: Wait for elements
    console.log('\n=== Example 3: Wait for elements ===');
    await client.navigateToUrl('https://example.com');
    await client.waitForElement({ selector: 'h1', timeout: 5000 });
    console.log('✓ Found h1 element on page');

    console.log('\n✅ All examples completed successfully!');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.close();
  }
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = MCPPlaywrightClient;