# AI Code Tracker Extension

A VS Code extension that tracks user typing activity and provides insights into AI usage patterns from VS Code's internal database.

## Features

### 🔤 **User Typing Tracker**

- **Real-time character counting**: Tracks every character you type across all files
- **Status bar display**: Shows current character count in the status bar
- **Session persistence**: Maintains count throughout your VS Code session

### 🤖 **AI Usage Analytics**

- **Database integration**: Reads AI usage data from VS Code's internal state database
- **Usage statistics**: Displays AI-related activity and patterns
- **Command palette access**: Easy access through "Show AI Usage Stats" command

## Commands

This extension contributes the following commands:

- `new-extension.helloWorld`: Displays a hello world message
- `new-extension.showAIStats`: Shows AI usage statistics from VS Code's database

## How to Use

1. **Install the extension** in VS Code
2. **Start typing** - you'll see character count updates in the status bar
3. **Open Command Palette** (`Ctrl+Shift+P` or `Cmd+Shift+P`)
4. **Search for "Show AI Usage Stats"** and execute the command
5. **View AI usage data** in the information message

## Requirements

- VS Code 1.85.0 or higher
- Node.js dependencies: `sqlite3`, `sqlite`

## Extension Settings

This extension does not currently contribute any VS Code settings.

## Development

### Building from Source

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Run in development mode
./run-extension.sh

# Package for distribution
npm run package
```

### Project Structure

- `src/extension.ts` - Main extension logic
- `out/extension.js` - Compiled JavaScript output
- `package.json` - Extension manifest and dependencies

## Known Issues

- AI usage data may not be available if VS Code's internal database structure changes
- Character counting resets when VS Code is restarted

## Release Notes

### 1.0.0

- Initial release with AI code tracking functionality
- User typing character counter
- AI usage statistics from VS Code database
- Status bar integration

---

## For more information

- [VS Code Extension API](https://code.visualstudio.com/api)
- [Extension Guidelines](https://code.visualstudio.com/api/references/extension-guidelines)

**Enjoy tracking your coding activity!**
