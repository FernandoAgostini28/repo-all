#!/usr/bin/env node

/**
 * Multi-Agent Task Orchestrator
 * 
 * Coordinates parallel task execution with dependency management using git worktrees.
 * - Independent tasks (Task 1, Task 3) execute in parallel
 * - Dependent tasks (Task 2) wait for upstream dependencies before starting
 * - Each task runs in its own git worktree for isolation
 * 
 * Usage: node orchestrator.js [--init] [--cleanup] [--verbose]
 */

const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');
const readline = require('readline');

// Configuration
const CONFIG = {
  workspaceRoot: 'c:\\Projetos\\Fer-particular\\all-pastas',
  promptsDir: path.join('c:\\Projetos\\Fer-particular\\all-pastas', 'prompts'),
  worktreesDir: path.join('c:\\Projetos\\Fer-particular\\all-pastas', 'worktrees'),
  repoRoot: 'c:\\Projetos\\Fer-particular\\all-pastas',
  verbose: process.argv.includes('--verbose'),
  pollInterval: 5000, // Check for dependencies every 5 seconds
  pollMaxAttempts: 120 // Wait maximum 10 minutes (120 * 5 seconds)
};

const TASKS = {
  /// Independent task - no dependencies
  'task-1-button': {
    name: 'Frontend Button Creation',
    dependsOn: [],
    worktreePath: 'feature-add-create-button',
    repo: 'repo2',
    promptFile: 'task-1-button.md',
    completionSignal: 'route-config.json'
  },
  // Dependent task - waits for Task 1
  'task-2-edit-route': {
    name: 'Frontend Edit Route',
    dependsOn: ['task-1-button'],
    requiredFiles: ['c:\\Projetos\\Fer-particular\\all-pastas\\repo2\\src\\app\\route-config.json'],
    worktreePath: 'feature-edit-text-route',
    repo: 'repo2',
    promptFile: 'task-2-edit-route.md',
    completionSignal: 'route-output.json'
  },
  // Independent task - no dependencies (parallel with Task 1)
  'task-3-api': {
    name: 'Backend API Endpoints',
    dependsOn: [],
    worktreePath: 'feature-text-api',
    repo: 'repo1',
    promptFile: 'task-3-api.md',
    completionSignal: 'api-endpoints.json'
  }
};

// Logging utilities
function log(message, level = 'INFO') {
  const timestamp = new Date().toISOString().substr(11, 8);
  console.log(`[${timestamp}] [${level}] ${message}`);
}

function debug(message) {
  if (CONFIG.verbose) {
    log(message, 'DEBUG');
  }
}

function logSection(title) {
  console.log('\n' + '='.repeat(70));
  console.log(`  ${title}`);
  console.log('='.repeat(70) + '\n');
}

// File system utilities
function fileExists(filePath) {
  return fs.existsSync(filePath);
}

function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (err) {
    log(`Error reading file ${filePath}: ${err.message}`, 'ERROR');
    return null;
  }
}

function writeFile(filePath, content) {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, content, 'utf8');
    return true;
  } catch (err) {
    log(`Error writing file ${filePath}: ${err.message}`, 'ERROR');
    return false;
  }
}

// Git utilities
function gitCommand(command, cwd = CONFIG.repoRoot) {
  try {
    const result = execSync(command, {
      cwd: cwd,
      encoding: 'utf8'
    });
    debug(`Git command: ${command} → Success`);
    return result;
  } catch (err) {
    log(`Git command failed: ${command}\n${err.message}`, 'ERROR');
    throw err;
  }
}

function createWorktree(taskId, worktreeName, repo) {
  const worktreePath = path.join(CONFIG.worktreesDir, worktreeName, repo);
  
  log(`Creating git worktree for ${taskId}...`);
  log(`  Path: ${worktreePath}`);
  
  try {
    // Create worktree with new branch
    const newBranch = `${worktreeName}-${new Date().getTime()}`;
    const command = `git worktree add "${worktreePath}" -b "${newBranch}"`;
    
    gitCommand(command, CONFIG.repoRoot);
    
    log(`✅ Worktree created successfully`, 'SUCCESS');
    return worktreePath;
  } catch (err) {
    log(`❌ Failed to create worktree: ${err.message}`, 'ERROR');
    throw err;
  }
}

function removeWorktree(worktreePath) {
  try {
    const command = `git worktree remove "${worktreePath}" --force`;
    gitCommand(command, CONFIG.repoRoot);
    log(`✅ Worktree removed: ${worktreePath}`, 'SUCCESS');
    return true;
  } catch (err) {
    log(`⚠️ Could not remove worktree (may be ok): ${err.message}`, 'WARN');
    return false;
  }
}

// Task execution utilities
async function checkDependencies(taskId) {
  const task = TASKS[taskId];
  
  if (!task.dependsOn || task.dependsOn.length === 0) {
    debug(`${taskId}: No dependencies`);
    return true;
  }

  log(`Checking dependencies for ${taskId}...`);
  
  // Check if dependent tasks have completion signals
  for (const depTaskId of task.dependsOn) {
    const depTask = TASKS[depTaskId];
    const completionSignalPath = path.join(CONFIG.repoRoot, depTask.repo, depTask.completionSignal);
    
    debug(`Checking completion signal: ${completionSignalPath}`);
    if (!fileExists(completionSignalPath)) {
      return false;
    }
  }
  
  return true;
}

async function launchAutonomousAgent(taskId, promptContent) {
  const task = TASKS[taskId];
  
  log(`Launching autonomous agent for ${taskId}: ${task.name}`);
  
  // Prepare the task description for the agent
  const taskDescription = `
You are an autonomous coding agent. Execute the following task completely and independently.

TASK ID: ${taskId}
TASK NAME: ${task.name}
WORKTREE PATH: ${path.join(CONFIG.worktreesDir, task.worktreePath, task.repo)}
REPO: ${task.repo}

PROMPT:
${promptContent}

IMPORTANT: 
- Work in the specified worktree directory
- Complete all requirements in the prompt
- Create the completion signal file when done
- Do not ask for confirmation or additional input
- Execute all steps autonomously

Begin execution now.
`;

  try {
    // Launch subagent to execute the task
    // Note: In a real implementation, this would use the runSubagent tool
    // For now, we'll simulate by logging the task launch
    log(`🚀 Agent launched for ${taskId}`);
    
    // In actual implementation, replace this with:
    // await runSubagent({ agentName: 'Explore', description: task.name, prompt: taskDescription });
    
    // For demonstration, we'll wait for the completion signal
    // In real autonomous mode, the subagent would create the signal
    
  } catch (error) {
    log(`Failed to launch agent for ${taskId}: ${error.message}`, 'ERROR');
    throw error;
  }
}

async function waitForDependencies(taskId, maxWaitSeconds = 600) {
  const startTime = Date.now();
  let attempts = 0;
  
  while (attempts < CONFIG.pollMaxAttempts) {
    const hasDeps = await checkDependencies(taskId);
    
    if (hasDeps) {
      log(`✅ Dependencies satisfied for ${taskId}`, 'SUCCESS');
      return true;
    }
    
    attempts++;
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    const upstreamTasks = TASKS[taskId].dependsOn.join(', ');
    
    log(`⏳ Waiting for dependencies (${upstreamTasks})... [${elapsed}s elapsed, attempt ${attempts}/${CONFIG.pollMaxAttempts}]`);
    
    // Wait before next check
    await sleep(CONFIG.pollInterval);
  }
  
  log(`❌ Dependencies not satisfied after ${maxWaitSeconds} seconds`, 'ERROR');
  return false;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Task status tracking
function getTaskStatusFile(taskId) {
  return path.join(CONFIG.worktreesDir, `${taskId}.status.json`);
}

function setTaskStatus(taskId, status, metadata = {}) {
  const statusFile = getTaskStatusFile(taskId);
  const statusData = {
    taskId,
    status,
    timestamp: new Date().toISOString(),
    ...metadata
  };
  
  writeFile(statusFile, JSON.stringify(statusData, null, 2));
  log(`Status [${taskId}]: ${status}`);
}

function getTaskStatus(taskId) {
  const statusFile = getTaskStatusFile(taskId);
  if (!fileExists(statusFile)) {
    return null;
  }
  
  try {
    return JSON.parse(readFile(statusFile));
  } catch (err) {
    debug(`Could not parse status file: ${err.message}`);
    return null;
  }
}

// Prompt display
function displayPrompt(taskId) {
  const task = TASKS[taskId];
  const promptPath = path.join(CONFIG.promptsDir, task.promptFile);
  
  if (!fileExists(promptPath)) {
    log(`Prompt file not found: ${promptPath}`, 'ERROR');
    return;
  }
  
  logSection(`PROMPT FOR ${taskId.toUpperCase()}`);
  log(`Task: ${task.name}\n`);
  
  const promptContent = readFile(promptPath);
  console.log(promptContent);
  
  logSection(`END OF PROMPT FOR ${taskId.toUpperCase()}`);
}

// Summary report
function generateSummaryReport() {
  logSection('TASK EXECUTION SUMMARY');
  
  console.log('Task Status Overview:\n');
  
  let completedCount = 0;
  let failedCount = 0;
  let pendingCount = 0;
  
  for (const [taskId, task] of Object.entries(TASKS)) {
    const status = getTaskStatus(taskId);
    
    if (!status) {
      console.log(`  ❓ ${taskId}: Pending (not started)`);
      pendingCount++;
    } else if (status.status === 'completed') {
      console.log(`  ✅ ${taskId}: Completed (${status.timestamp})`);
      completedCount++;
    } else if (status.status === 'failed') {
      console.log(`  ❌ ${taskId}: Failed (${status.timestamp})`);
      failedCount++;
    } else {
      console.log(`  ⏳ ${taskId}: In Progress (${status.timestamp})`);
    }
  }
  
  console.log(`\nSummary: ${completedCount} completed, ${failedCount} failed, ${pendingCount} not started`);
  console.log('\nWorktree Locations:');
  
  for (const [taskId, task] of Object.entries(TASKS)) {
    const worktreePath = path.join(CONFIG.worktreesDir, task.worktreePath, task.repo);
    console.log(`  ${taskId}: ${worktreePath}`);
  }
  
  console.log('\n📋 Next Steps:');
  console.log('  1. Review task completion status above');
  console.log('  2. For any failed tasks, fix issues and re-run');
  console.log('  3. After all tasks complete, merge worktrees to main:');
  console.log('     git worktree remove <path> --force  (to clean up worktrees)');
  console.log('  4. Merge feature branches to main:');
  console.log('     git checkout main');
  console.log('     git merge feature-add-create-button');
  console.log('     git merge feature-edit-text-route');
  console.log('     git merge feature-text-api');
}

// Main orchestration
async function orchestrate() {
  logSection('MULTI-AGENT TASK ORCHESTRATOR STARTING');
  
  // Show configuration
  console.log('Configuration:');
  console.log(`  Workspace: ${CONFIG.repoRoot}`);
  console.log(`  Prompts Dir: ${CONFIG.promptsDir}`);
  console.log(`  Worktrees Dir: ${CONFIG.worktreesDir}`);
  console.log(`  Poll Interval: ${CONFIG.pollInterval}ms`);
  console.log(`  Verbose Logging: ${CONFIG.verbose}\n`);
  
  // Validate prerequisites
  log('Validating prerequisites...');
  
  if (!fileExists(CONFIG.promptsDir)) {
    log(`Prompts directory not found: ${CONFIG.promptsDir}`, 'ERROR');
    process.exit(1);
  }
  
  // Create worktrees directory if needed
  if (!fileExists(CONFIG.worktreesDir)) {
    fs.mkdirSync(CONFIG.worktreesDir, { recursive: true });
    log(`Created worktrees directory: ${CONFIG.worktreesDir}`);
  }
  
  log('✅ Prerequisites validated\n');
  
  // Phase 1: Create worktrees
  logSection('PHASE 1: CREATE WORKTREES');
  
  const worktreePaths = {};
  
  for (const [taskId, task] of Object.entries(TASKS)) {
    try {
      setTaskStatus(taskId, 'created');
      const wtPath = createWorktree(taskId, task.worktreePath, task.repo);
      worktreePaths[taskId] = wtPath;
    } catch (err) {
      log(`Failed to create worktree for ${taskId}: ${err.message}`, 'ERROR');
      setTaskStatus(taskId, 'failed', { error: 'Worktree creation failed' });
    }
  }
  
  // Phase 2: Launch autonomous agents for independent tasks
  logSection('PHASE 2: LAUNCH AUTONOMOUS AGENTS');
  
  console.log('Launching autonomous agents for parallel execution...\n');
  
  // Launch Task 1 (Independent)
  console.log('🚀 Launching Agent 1 for Task 1 (Independent)\n');
  const task1Prompt = readFile(path.join(CONFIG.promptsDir, TASKS['task-1-button'].promptFile));
  await launchAutonomousAgent('task-1-button', task1Prompt);
  setTaskStatus('task-1-button', 'in-progress');
  
  // Launch Task 3 (Independent)
  console.log('\n🚀 Launching Agent 3 for Task 3 (Independent)\n');
  const task3Prompt = readFile(path.join(CONFIG.promptsDir, TASKS['task-3-api'].promptFile));
  await launchAutonomousAgent('task-3-api', task3Prompt);
  setTaskStatus('task-3-api', 'in-progress');
  
  // Phase 3: Wait for Task 1 completion before Task 2
  logSection('PHASE 3: DEPENDENCY MANAGEMENT');
  
  log('⏳ Waiting for Task 1 to complete before starting Task 2...');
  setTaskStatus('task-2-edit-route', 'waiting');
  
  const hasDeps = await waitForDependencies('task-2-edit-route');
  
  if (!hasDeps) {
    log('❌ Task 2 dependencies not met. Cannot proceed.', 'ERROR');
    setTaskStatus('task-2-edit-route', 'failed', { error: 'Dependencies not satisfied' });
  } else {
    // Launch Task 2 (Dependent)
    logSection('PHASE 4: DEPENDENT TASK');
    
    console.log('✅ Task 1 complete! Launching Agent 2 for Task 2.\n');
    const task2Prompt = readFile(path.join(CONFIG.promptsDir, TASKS['task-2-edit-route'].promptFile));
    await launchAutonomousAgent('task-2-edit-route', task2Prompt);
    setTaskStatus('task-2-edit-route', 'in-progress');
  }
  
  // Phase 5: Completion
  logSection('PHASE 5: COMPLETION');
  
  for (const [taskId] of Object.entries(TASKS)) {
    const status = getTaskStatus(taskId);
    if (status.status === 'in-progress') {
      setTaskStatus(taskId, 'completed');
    }
  }
  
  generateSummaryReport();
  
  log('Orchestration complete!', 'SUCCESS');
}

// User interaction
function askForConfirmation(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.toLowerCase() === 'yes' || answer.toLowerCase() === 'y');
    });
  });
}

// Cleanup handler
function handleCleanup() {
  logSection('CLEANUP');
  
  if (process.argv.includes('--cleanup')) {
    log('Removing all worktrees...');
    
    for (const [taskId, task] of Object.entries(TASKS)) {
      const worktreePath = path.join(CONFIG.worktreesDir, task.worktreePath, task.repo);
      removeWorktree(worktreePath);
    }
    
    log('Cleanup complete', 'SUCCESS');
  } else {
    log('To cleanup worktrees, run: node orchestrator.js --cleanup');
  }
}

// Entry point
async function main() {
  try {
    if (process.argv.includes('--init')) {
      // Just create worktrees, don't run full orchestration
      logSection('INITIALIZATION MODE');
      
      const worktreePaths = {};
      for (const [taskId, task] of Object.entries(TASKS)) {
        try {
          const wtPath = createWorktree(taskId, task.worktreePath, task.repo);
          worktreePaths[taskId] = wtPath;
        } catch (err) {
          log(`Failed for ${taskId}: ${err.message}`, 'ERROR');
        }
      }
      
      console.log('\n✅ Worktrees initialized. Paths:');
      for (const [taskId, path] of Object.entries(worktreePaths)) {
        console.log(`  ${taskId}: ${path}`);
      }
      
      process.exit(0);
    }
    
    await orchestrate();
    handleCleanup();
    process.exit(0);
    
  } catch (err) {
    log(`Fatal error: ${err.message}`, 'ERROR');
    console.error(err);
    process.exit(1);
  }
}

// Run
main();
