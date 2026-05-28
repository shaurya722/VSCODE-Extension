#!/bin/bash

# Compile the TypeScript code
echo "Compiling TypeScript..."
npm run compile

# Run the extension in a new VS Code window
echo "Opening VS Code with extension..."
code --extensionDevelopmentPath=/home/shaurya/Desktop/VSCODE-Extension/new-extension 