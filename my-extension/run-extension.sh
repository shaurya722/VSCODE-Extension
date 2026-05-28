#!/bin/bash
echo "Starting VS Code Extension Development Host..."
echo "Extension path: $(pwd)"
code --extensionDevelopmentPath="$(pwd)"
echo "Extension Development Host started!" 