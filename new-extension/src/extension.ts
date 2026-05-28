// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from "vscode";
import * as path from "path";
import * as os from "os";
import sqlite3 from "sqlite3";
import { open } from "sqlite";

let userTypedChars = 0;

async function readAIUsageFromStateDB(): Promise<any[]> {
  const dbPath = path.join(
    os.homedir(),
    ".config",
    "Windsurf",
    "User",
    "globalStorage",
    "state.vscdb"
  );

  try {
    const db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });

    const rows = await db.all(
      "SELECT key, value FROM ItemTable WHERE key LIKE '%ai%' OR key LIKE '%windsurf%' OR key LIKE '%cascade%' OR key LIKE '%model%' OR key LIKE '%chat%' OR key LIKE '%completion%' LIMIT 50;"
    );
    await db.close();
    return rows;
  } catch (err) {
    console.error("Error reading state.vscdb:", err);
    return [];
  }
}

interface AIInfo {
  models: Array<{ key: string; value: string }>;
  history: Array<{ key: string; value: string }>;
  codeGenerated: number;
  sessions: Array<{ key: string; value: string }>;
  settings: { [key: string]: string };
}

function parseAIUsageData(data: any[]): AIInfo {
  const aiInfo: AIInfo = {
    models: [],
    history: [],
    codeGenerated: 0,
    sessions: [],
    settings: {},
  };

  data.forEach((row) => {
    try {
      const key = row.key;
      const value = row.value;

      // Parse different types of AI data
      if (key.includes("model") || key.includes("ai")) {
        if (key.includes("selected") || key.includes("current")) {
          aiInfo.models.push({ key, value });
        } else if (key.includes("history") || key.includes("chat")) {
          aiInfo.history.push({ key, value });
        } else if (key.includes("generated") || key.includes("completion")) {
          aiInfo.codeGenerated += value.length || 0;
        } else {
          aiInfo.settings[key] = value;
        }
      }

      // Parse Windsurf/Cascade specific data
      if (key.includes("windsurf") || key.includes("cascade")) {
        if (key.includes("session") || key.includes("conversation")) {
          aiInfo.sessions.push({ key, value });
        } else if (key.includes("model") || key.includes("provider")) {
          aiInfo.models.push({ key, value });
        }
      }
    } catch (err) {
      console.error("Error parsing row:", row, err);
    }
  });

  return aiInfo;
}

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
  // Use the console to output diagnostic information (console.log) and errors (console.error)
  // This line of code will only be executed once when your extension is activated
  console.log('Congratulations, your extension "new-extension" is now active!');

  // Track user typing
  vscode.workspace.onDidChangeTextDocument((event) => {
    event.contentChanges.forEach((change) => {
      if (change.text.length > 0) {
        userTypedChars += change.text.length;
      }
    });

    vscode.window.setStatusBarMessage(
      `User typed chars: ${userTypedChars}`,
      2000
    );
  });

  // The command has been defined in the package.json file
  // Now provide the implementation of the command with registerCommand
  // The commandId parameter must match the command field in package.json
  const helloWorldDisposable = vscode.commands.registerCommand(
    "new-extension.helloWorld",
    () => {
      // The code you place here will be executed every time your command is executed
      // Display a message box to the user
      vscode.window.showInformationMessage("Hello World from New-Extension!");
    }
  );

  // Command to view AI usage with webview
  const aiStatsDisposable = vscode.commands.registerCommand(
    "new-extension.showAIStats",
    async () => {
      try {
        console.log("Fetching AI usage data...");
        const aiData = await readAIUsageFromStateDB();
        console.log("Raw AI data:", aiData);

        const parsedData = parseAIUsageData(aiData);
        console.log("Parsed AI data:", parsedData);

        // Create and show webview
        const panel = vscode.window.createWebviewPanel(
          "aiStats",
          "AI Usage Statistics",
          vscode.ViewColumn.One,
          {
            enableScripts: true,
            retainContextWhenHidden: true,
          }
        );

        panel.webview.html = getWebviewContent(parsedData, aiData);

        // Show success message
        vscode.window.showInformationMessage(
          "AI Usage Statistics opened in webview!"
        );
      } catch (error: any) {
        console.error("Error in showAIStats command:", error);
        vscode.window.showErrorMessage(
          `Error: ${error.message || "Unknown error"}`
        );
      }
    }
  );

  context.subscriptions.push(helloWorldDisposable, aiStatsDisposable);

  // Show activation message
  vscode.window.showInformationMessage(
    "New Extension with AI tracking activated!"
  );
}

function getWebviewContent(parsedData: AIInfo, rawData: any[]): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Usage Statistics</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: var(--vscode-editor-background);
            color: var(--vscode-editor-foreground);
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding: 20px;
            background: var(--vscode-editor-inactiveSelectionBackground);
            border-radius: 8px;
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .stat-card {
            background: var(--vscode-editor-background);
            border: 1px solid var(--vscode-panel-border);
            border-radius: 8px;
            padding: 20px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .stat-card h3 {
            margin-top: 0;
            color: var(--vscode-textLink-foreground);
            border-bottom: 2px solid var(--vscode-textLink-foreground);
            padding-bottom: 10px;
        }
        .stat-item {
            margin: 10px 0;
            padding: 10px;
            background: var(--vscode-editor-inactiveSelectionBackground);
            border-radius: 4px;
        }
        .stat-label {
            font-weight: bold;
            color: var(--vscode-textPreformat-foreground);
        }
        .stat-value {
            margin-top: 5px;
            word-break: break-all;
            font-family: 'Courier New', monospace;
            font-size: 12px;
        }
        .user-stats {
            background: var(--vscode-textBlockQuote-background);
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
        }
        .tabs {
            display: flex;
            border-bottom: 1px solid var(--vscode-panel-border);
            margin-bottom: 20px;
        }
        .tab {
            padding: 10px 20px;
            cursor: pointer;
            border: none;
            background: none;
            color: var(--vscode-foreground);
            border-bottom: 2px solid transparent;
        }
        .tab.active {
            border-bottom-color: var(--vscode-textLink-foreground);
            background: var(--vscode-editor-inactiveSelectionBackground);
        }
        .tab-content {
            display: none;
        }
        .tab-content.active {
            display: block;
        }
        .refresh-btn {
            background: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 10px 20px;
            border-radius: 4px;
            cursor: pointer;
            margin-bottom: 20px;
        }
        .refresh-btn:hover {
            background: var(--vscode-button-hoverBackground);
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🤖 AI Usage Statistics</h1>
            <p>Track your AI model usage, history, and code generation</p>
        </div>

        <button class="refresh-btn" onclick="refreshData()">🔄 Refresh Data</button>

        <div class="user-stats">
            <h3>👤 User Activity</h3>
            <div class="stat-item">
                <div class="stat-label">Characters Typed:</div>
                <div class="stat-value">${userTypedChars} characters</div>
            </div>
        </div>

        <div class="tabs">
            <button class="tab active" onclick="showTab('models')">🤖 AI Models</button>
            <button class="tab" onclick="showTab('history')">📚 History</button>
            <button class="tab" onclick="showTab('sessions')">💬 Sessions</button>
            <button class="tab" onclick="showTab('raw')">🔧 Raw Data</button>
        </div>

        <div id="models" class="tab-content active">
            <div class="stats-grid">
                <div class="stat-card">
                    <h3>Selected Models</h3>
                    ${
                      parsedData.models.length > 0
                        ? parsedData.models
                            .map(
                              (model) => `
                            <div class="stat-item">
                                <div class="stat-label">${model.key}</div>
                                <div class="stat-value">${model.value}</div>
                            </div>
                        `
                            )
                            .join("")
                        : '<div class="stat-item">No model selection data found</div>'
                    }
                </div>
                <div class="stat-card">
                    <h3>AI Settings</h3>
                    ${
                      Object.keys(parsedData.settings).length > 0
                        ? Object.entries(parsedData.settings)
                            .map(
                              ([key, value]) => `
                            <div class="stat-item">
                                <div class="stat-label">${key}</div>
                                <div class="stat-value">${JSON.stringify(
                                  value,
                                  null,
                                  2
                                )}</div>
                            </div>
                        `
                            )
                            .join("")
                        : '<div class="stat-item">No AI settings found</div>'
                    }
                </div>
            </div>
        </div>

        <div id="history" class="tab-content">
            <div class="stat-card">
                <h3>AI Interaction History</h3>
                ${
                  parsedData.history.length > 0
                    ? parsedData.history
                        .map(
                          (item) => `
                        <div class="stat-item">
                            <div class="stat-label">${item.key}</div>
                            <div class="stat-value">${item.value}</div>
                        </div>
                    `
                        )
                        .join("")
                    : '<div class="stat-item">No history data found</div>'
                }
            </div>
        </div>

        <div id="sessions" class="tab-content">
            <div class="stat-card">
                <h3>AI Sessions & Conversations</h3>
                ${
                  parsedData.sessions.length > 0
                    ? parsedData.sessions
                        .map(
                          (session) => `
                        <div class="stat-item">
                            <div class="stat-label">${session.key}</div>
                            <div class="stat-value">${session.value}</div>
                        </div>
                    `
                        )
                        .join("")
                    : '<div class="stat-item">No session data found</div>'
                }
            </div>
        </div>

        <div id="raw" class="tab-content">
            <div class="stat-card">
                <h3>Raw Database Data</h3>
                <div class="stat-item">
                    <div class="stat-label">Total Records Found:</div>
                    <div class="stat-value">${rawData.length}</div>
                </div>
                ${rawData
                  .map(
                    (item, index) => `
                    <div class="stat-item">
                        <div class="stat-label">Record ${index + 1}: ${
                      item.key
                    }</div>
                        <div class="stat-value">${item.value}</div>
                    </div>
                `
                  )
                  .join("")}
            </div>
        </div>
    </div>

    <script>
        function showTab(tabName) {
            // Hide all tab contents
            const tabContents = document.querySelectorAll('.tab-content');
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Remove active class from all tabs
            const tabs = document.querySelectorAll('.tab');
            tabs.forEach(tab => tab.classList.remove('active'));
            
            // Show selected tab content
            document.getElementById(tabName).classList.add('active');
            
            // Add active class to clicked tab
            event.target.classList.add('active');
        }

        function refreshData() {
            // This would need to be implemented with message passing to the extension
            location.reload();
        }
    </script>
</body>
</html>`;
}

// This method is called when your extension is deactivated
export function deactivate() {}
