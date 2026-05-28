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
      "SELECT key, value FROM ItemTable WHERE key LIKE '%ai%' LIMIT 20;"
    );
    await db.close();
    return rows;
  } catch (err) {
    console.error("Error reading state.vscdb:", err);
    return [];
  }
}

export function activate(context: vscode.ExtensionContext) {
  console.log("AI Code Tracker extension is now active!");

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

  // Command to view AI usage
  const disposable = vscode.commands.registerCommand(
    "aiCodeTracker.showAIStats",
    async () => {
      const aiData = await readAIUsageFromStateDB();
      vscode.window.showInformationMessage(
        `AI usage: ${JSON.stringify(aiData)}`
      );
    }
  );

  context.subscriptions.push(disposable);

  // Show activation message
  vscode.window.showInformationMessage("AI Code Tracker extension activated!");
}

export function deactivate() {}
