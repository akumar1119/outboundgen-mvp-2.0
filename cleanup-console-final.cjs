const fs = require('fs');
const path = require('path');

// Find all JS/JSX files in src directory
function getAllSourceFiles() {
  const srcDir = path.join(__dirname, 'src');
  const files = [];

  function walkDir(dir) {
    const items = fs.readdirSync(dir);

    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        // Skip node_modules and test directories
        if (
!['node_modules', '__tests__', '.git'].includes(item)
) {
          walkDir(fullPath);
        }
      } else if (item.endsWith('.js') || item.endsWith('.jsx')) {
        // Exclude backup files and test files
        if (!item.includes('backup') &&
!item.includes('bak') &&
!item.includes('test') &&
!item.includes('debug') &&
!item.includes('copy')) {
          files.push(fullPath);
        }
      }
    }
  }

  walkDir(srcDir);
  return files;
}

// Enhanced console statement removal patterns
function removeConsoleStatements(code) {
  // Remove single-line console statements (log, warn, info, debug)
  let cleaned = code.replace(/^\s*console\.(log|warn|info|debug)\([^)]*\);?\s*$/gm, '');

  // Remove multi-line console statements
  // Pattern matches: console.log(...) that may span multiple lines
  const multiLineConsolePattern = /^\s*console\.(log|warn|info|debug)\s*\([^)]*[\s\S]*?\);?\s*$/gm;
  cleaned = cleaned.replace(multiLineConsolePattern, (match) => {
    // Check if it's a complete statement (not partial)
    const openParens = (match.match(/\(/g) || []).length;
    const closeParens = (match.match(/\)/g) || []).length;
    if (openParens === closeParens) {
      return '';
    }
    return match; // Keep if it's incomplete
  });

  return cleaned;
}

function cleanFile(filePath) {
  console.log(`Cleaning: ${filePath}`);

  try {
    let content = fs.readFileSync(filePath, 'utf8');
    const originalLength = content.length;

    // First pass: remove console statements
    let cleaned = removeConsoleStatements(content);

    // Second pass: remove multi-line console statements more aggressively
    // This handles cases where console.log spans multiple lines
    const lines = cleaned.split('\n');
    const resultLines = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const consoleMatch = line.match(/^\s*console\.(log|warn|info|debug)\s*\(/);

      if (consoleMatch) {
        // Find the end of this console statement
        let consoleContent = line;
        let openParens = (line.match(/\(/g) || []).length;
        let closeParens = (line.match(/\)/g) || []).length;
        let j = i + 1;

        while (openParens > closeParens && j < lines.length) {
          consoleContent += '\n' + lines[j];
          openParens += (lines[j].match(/\(/g) || []).length;
          closeParens += (lines[j].match(/\)/g) || []).length;
          j++;
        }

        // Check if the original line had only the console statement
        const trimmedLine = line.trim();
        const isOnlyConsole = trimmedLine.startsWith('console.') &&
                              trimmedLine.endsWith(');') &&
                              !trimmedLine.includes('//');

        if (isOnlyConsole || openParens === closeParens) {
          // Remove the entire multi-line console statement
          i = j;
          continue;
        } else {
          // Keep the line, it's not a standalone console statement
          resultLines.push(line);
          i++;
        }
      } else {
        resultLines.push(line);
        i++;
      }
    }

    const finalContent = resultLines.join('\n');

    // Clean up empty lines that were created
    const finalLines = finalContent.split('\n');
    const cleanedLines = [];
    let prevWasEmpty = false;

    for (let k = 0; k < finalLines.length; k++) {
      const line = finalLines[k];
      const isEmpty = line.trim() === '';

      if (!isEmpty || !prevWasEmpty) {
        cleanedLines.push(line);
      }

      prevWasEmpty = isEmpty;
    }

    const newContent = cleanedLines.join('\n');
    const newLength = newContent.length;
    const removedChars = originalLength - newLength;

    if (removedChars > 0) {
      console.log(`  ✓ Removed ${removedChars} characters`);
      fs.writeFileSync(filePath, newContent, 'utf8');
      return true;
    } else {
      console.log(`  - No changes needed`);
      return false;
    }
  } catch (error) {
    console.error(`  ✗ Error: ${error.message}`);
    return false;
  }
}

function main() {
  console.log('Starting final comprehensive console statement cleanup...\n');

  const filesToClean = getAllSourceFiles();
  console.log(`Found ${filesToClean.length} source files to check\n`);

  let cleanedCount = 0;
  let noChangeCount = 0;
  let errorCount = 0;

  filesToClean.forEach(file => {
    if (fs.existsSync(file)) {
      if (cleanFile(file)) {
        cleanedCount++;
      } else {
        noChangeCount++;
      }
    } else {
      console.warn(`⚠ File not found: ${file}`);
      errorCount++;
    }
  });

  console.log(`\nSummary:`);
  console.log(`  - Files cleaned: ${cleanedCount}`);
  console.log(`  - Files with no changes: ${noChangeCount}`);
  console.log(`  - Files with errors/not found: ${errorCount}`);
  console.log(`  - Total files processed: ${filesToClean.length}`);
}

main();
