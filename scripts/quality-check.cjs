#!/usr/bin/env node
/**
 * Code Quality Gate - Runs after every significant change
 * Catches: Duplicates, corruption, garbage, syntax errors
 */

const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, '..', 'src');

// Issues found during check
const issues = [];

// ANSI colors for output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(color, message) {
  console.log(`${color}${message}${colors.reset}`);
}

// ============================================
// CHECK 1: File Integrity
// ============================================
function checkFileIntegrity() {
  log(colors.blue, '\n🔍 CHECK 1: File Integrity...\n');

  const criticalFiles = [
    'src/App.jsx',
    'src/main.jsx',
    'src/AppRouter.jsx',
    'src/components/SettingsPage.jsx',
    'src/stores/UnifiedSettingsStore.js',
    'src/context/AppContext.jsx',
  ];

  for (const file of criticalFiles) {
    const filePath = path.join(__dirname, '..', file);
    if (!fs.existsSync(filePath)) {
      issues.push({
        type: 'CRITICAL',
        file,
        message: 'Critical file missing!',
      });
      log(colors.red, `  ❌ ${file} - MISSING!`);
    } else {
      const content = fs.readFileSync(filePath, 'utf8');

      // Check for empty files
      if (content.trim().length < 100) {
        issues.push({
          type: 'WARNING',
          file,
          message: 'File suspiciously small (possibly corrupted)',
        });
        log(colors.yellow, `  ⚠️  ${file} - Too small (${content.trim().length} chars)`);
      } else {
        log(colors.green, `  ✅ ${file} - OK`);
      }
    }
  }
}

// ============================================
// CHECK 2: Duplicate Code Detection
// ============================================
function checkDuplicates() {
  log(colors.blue, '\n🔍 CHECK 2: Duplicate Code Detection...\n');

  const jsFiles = getAllJsFiles();

  // Check for duplicate imports
  const importMap = new Map();

  jsFiles.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    const imports = content.match(/^import .+ from ['"].+['"];?$/gm) || [];

    imports.forEach(imp => {
      const key = imp.trim();
      if (!importMap.has(key)) {
        importMap.set(key, []);
      }
      importMap.get(key).push(file);
    });
  });

  // Find duplicates
  let duplicateCount = 0;
  importMap.forEach((files, imp) => {
    if (files.length > 5) {
      duplicateCount++;
      log(colors.yellow, `  ⚠️  Import used ${files.length} times: ${imp.substring(0, 60)}...`);
      issues.push({
        type: 'INFO',
        category: 'dup-import',
        message: `Import "${imp.substring(0, 50)}..." used ${files.length} times`,
      });
    }
  });

  if (duplicateCount === 0) {
    log(colors.green, '  ✅ No excessive duplicate imports found');
  }
}

// ============================================
// CHECK 3: Syntax & Structure Issues
// ============================================
function checkSyntax() {
  log(colors.blue, '\n🔍 CHECK 3: Syntax & Structure Issues...\n');

  const jsFiles = getAllJsFiles();

  jsFiles.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');

    // Check for console.log left in production code
    const consoleLogs = content.match(/console\.log/g);
    if (consoleLogs && consoleLogs.length > 10) {
      issues.push({
        type: 'WARNING',
        file,
        message: `Excessive console.log statements (${consoleLogs.length} found)`,
      });
      log(colors.yellow, `  ⚠️  ${path.relative(SRC_DIR, file)} - ${consoleLogs.length} console.log() calls`);
    }

    // Check for TODO/FIXME comments
    const todos = content.match(/\/\/\s*(TODO|FIXME|XXX|HACK)/gi);
    if (todos) {
      log(colors.cyan, `  📝 ${path.relative(SRC_DIR, file)} - ${todos.length} TODO/FIXME comments`);
    }

    // Check for debugger statements
    if (content.includes('debugger')) {
      issues.push({
        type: 'WARNING',
        file,
        message: 'debugger statement found in code',
      });
      log(colors.red, `  ❌ ${path.relative(SRC_DIR, file)} - Contains debugger statement`);
    }

    // Check for suspicious patterns
    const suspiciousPatterns = [
      { pattern: /import.*from ['"]\.\.\/\.\.\/\.\.\//, message: 'Deep import path (3+ levels)' },
      { pattern: /\/\*[\s\S]*?\*\/[\s\S]*?\/\*[\s\S]*?\*\//, message: 'Adjacent multiline comments' },
      { pattern: /\.\s*\n\s*\./, message: 'Broken object chaining' },
    ];

    suspiciousPatterns.forEach(({ pattern, message }) => {
      if (pattern.test(content)) {
        issues.push({
          type: 'INFO',
          file,
          message,
        });
        log(colors.cyan, `  📌 ${path.relative(SRC_DIR, file)} - ${message}`);
      }
    });
  });
}

// ============================================
// CHECK 4: Component Quality
// ============================================
function checkComponentQuality() {
  log(colors.blue, '\n🔍 CHECK 4: Component Quality...\n');

  const componentFiles = getAllJsFiles().filter(f => f.includes('components/'));

  componentFiles.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    const relativePath = path.relative(SRC_DIR, file);

    // Check for component size
    const lineCount = content.split('\n').length;
    if (lineCount > 500) {
      issues.push({
        type: 'WARNING',
        file: relativePath,
        message: `Large component (${lineCount} lines) - consider splitting`,
      });
      log(colors.yellow, `  ⚠️  ${relativePath} - ${lineCount} lines (consider splitting)`);
    }

    // Check for prop-types missing (optional check)
    const hasExports = content.includes('export');
    const hasDocBlock = content.includes('/**');
    if (hasExports && !hasDocBlock) {
      log(colors.cyan, `  📝 ${relativePath} - Missing JSDoc comments`);
    }
  });
}

// ============================================
// CHECK 5: Garbage Detection
// ============================================
function checkGarbage() {
  log(colors.blue, '\n🔍 CHECK 5: Garbage Detection...\n');

  const jsFiles = getAllJsFiles();

  jsFiles.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    const relativePath = path.relative(SRC_DIR, file);

    // Check for commented-out code
    const commentedCode = content.match(/^(\/\/|\/\*| \*).*(?:function|const|let|var|import|export)/gm);
    if (commentedCode && commentedCode.length > 3) {
      issues.push({
        type: 'INFO',
        file: relativePath,
        message: `Possible commented-out code (${commentedCode.length} instances)`,
      });
      log(colors.cyan, `  🗑️  ${relativePath} - ${commentedCode.length} instances of commented-out code`);
    }

    // Check for unused imports (basic check)
    const imports = content.match(/^import .+ from ['"](.+)['"];?$/gm) || [];
    const unusedImports = imports.filter(imp => {
      const match = imp.match(/import (.+?) from ['"](.+)['"]/);
      if (!match) return false;

      const [, imported] = match;
      const importedName = imported.split(',').map(s => s.trim()).pop().replace(/[{}]/g, '').trim();

      // Skip wildcard imports and complex imports
      if (!importedName || importedName.startsWith('*')) return false;

      // Check if imported name is used in the file (escape special regex chars)
      const escapedName = importedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escapedName}\\b`);
      return !regex.test(content);
    });

    if (unusedImports.length > 0) {
      log(colors.yellow, `  ⚠️  ${relativePath} - ${unusedImports.length} potentially unused imports`);
    }
  });
}

// ============================================
// CHECK 6: Store/State Consistency
// ============================================
function checkStoreConsistency() {
  log(colors.blue, '\n🔍 CHECK 6: Store/State Consistency...\n');

  const storeFiles = getAllJsFiles().filter(f =>
    f.includes('stores/') || f.includes('context/')
  );

  storeFiles.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    const relativePath = path.relative(SRC_DIR, file);

    // Check for direct state mutations
    const mutations = content.match(/[a-zA-Z_$][a-zA-Z0-9_$]*\s*=\s*[^=]/g);
    if (mutations) {
      log(colors.cyan, `  🔍 ${relativePath} - ${mutations.length} potential state mutations (review manually)`);
    }

    // Check for useEffect without dependencies
    const useEffects = content.match(/useEffect\([^,]+,\s*\[\]\)/g) || [];
    if (useEffects.length > 0) {
      log(colors.yellow, `  ⚠️  ${relativePath} - ${useEffects.length} useEffect with empty dependency array`);
    }
  });
}

// ============================================
// CHECK 7: Import Organization
// ============================================
function checkImports() {
  log(colors.blue, '\n🔍 CHECK 7: Import Organization...\n');

  const jsFiles = getAllJsFiles();

  jsFiles.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');

    let lastImportLine = -1;
    let hasIssue = false;

    lines.forEach((line, index) => {
      if (line.trim().startsWith('import ')) {
        lastImportLine = index;

        // Check for non-alphabetical imports
        if (index > 0 && lines[index - 1].trim().startsWith('import ')) {
          const current = line.trim();
          const previous = lines[index - 1].trim();
          if (current < previous) {
            hasIssue = true;
          }
        }
      }
    });

    if (hasIssue) {
      log(colors.cyan, `  📋 ${path.relative(SRC_DIR, file)} - Imports not alphabetically organized`);
    }
  });
}

// ============================================
// HELPERS
// ============================================
function getAllJsFiles() {
  const jsFiles = [];

  function walkDir(dir) {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);

      if (stat.isDirectory() && !file.includes('node_modules') && !file.startsWith('.')) {
        walkDir(filePath);
      } else if (file.match(/\.(jsx?|js)$/)) {
        jsFiles.push(filePath);
      }
    });
  }

  walkDir(SRC_DIR);
  return jsFiles;
}

// ============================================
// MAIN
// ============================================
function runQualityCheck() {
  log(colors.magenta, '\n' + '='.repeat(60));
  log(colors.magenta, '🔍 OUTBOUNDGEN CODE QUALITY GATE');
  log(colors.magenta, '='.repeat(60));

  try {
    checkFileIntegrity();
    checkDuplicates();
    checkSyntax();
    checkComponentQuality();
    checkGarbage();
    checkStoreConsistency();
    checkImports();

    log(colors.blue, '\n' + '='.repeat(60));
    log(colors.blue, '📊 QUALITY CHECK SUMMARY');
    log(colors.blue, '='.repeat(60));

    const critical = issues.filter(i => i.type === 'CRITICAL').length;
    const warnings = issues.filter(i => i.type === 'WARNING').length;
    const infos = issues.filter(i => i.type === 'INFO').length;

    log(colors.red, `\n  ❌ Critical Issues: ${critical}`);
    log(colors.yellow, `  ⚠️  Warnings: ${warnings}`);
    log(colors.cyan, `  ℹ️  Info: ${infos}`);

    if (critical === 0 && warnings === 0) {
      log(colors.green, '\n✅ QUALITY GATE PASSED! Code is clean.\n');
      return 0;
    } else if (critical === 0) {
      log(colors.yellow, '\n⚠️  QUALITY GATE PASSED WITH WARNINGS. Review recommended.\n');
      return 0;
    } else {
      log(colors.red, '\n❌ QUALITY GATE FAILED! Fix critical issues before committing.\n');
      return 1;
    }
  } catch (error) {
    log(colors.red, `\n❌ ERROR running quality check: ${error.message}\n`);
    return 1;
  }
}

// Run if called directly
if (require.main === module) {
  const exitCode = runQualityCheck();
  process.exit(exitCode);
}

module.exports = { runQualityCheck };
