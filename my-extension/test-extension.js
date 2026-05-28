// Simple test to verify extension loading
const path = require("path");
const fs = require("fs");

console.log("Testing extension setup...");

// Check if main file exists
const mainFile = path.join(__dirname, "extension.js");
if (fs.existsSync(mainFile)) {
  console.log("✅ extension.js exists");
} else {
  console.log("❌ extension.js not found");
}

// Check package.json
const packageFile = path.join(__dirname, "package.json");
if (fs.existsSync(packageFile)) {
  console.log("✅ package.json exists");
  const packageData = JSON.parse(fs.readFileSync(packageFile, "utf8"));
  console.log("Main file:", packageData.main);
  console.log("Commands:", packageData.contributes?.commands?.length || 0);
} else {
  console.log("❌ package.json not found");
}

console.log("Extension test complete");
