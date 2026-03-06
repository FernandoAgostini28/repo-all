# Multi-Agent Parallel Orchestration System

**Orchestrate multiple AI agents working in parallel with automatic dependency management, using git worktrees for complete isolation and file-based signaling for inter-agent communication.**

## Overview

This system enables running **3 independent parallel tasks** with **automatic dependency chaining**:
- **Task 1 & 3**: Run simultaneously (no dependencies)
- **Task 2**: Waits for Task 1 to complete, then runs automatically

Each agent works in its own git worktree, preventing file conflicts and enabling true parallelism.

### Use Cases
- Complex feature development requiring frontend and backend changes in parallel
- Coordinated refactoring across multiple components
- Dependency-aware task queuing without manual coordination
- Multi-team simulation with automatic handoffs

---

## Quick Start (Choose Your Platform)

### Option 1: PowerShell (Recommended for Windows)
```powershell
# Navigate to workspace root
cd c:\Projetos\Fer-particular\all-pastas

# Run orchestrator (interactive)
.\orchestrate.ps1

# OR run with auto-start (requires approval)
.\orchestrate.ps1 -Init

# For verbose output during execution
.\orchestrate.ps1 -Verbose
```

### Option 2: Node.js (Cross-Platform)
```bash
# Navigate to workspace root
cd c:\Projetos\Fer-particular\all-pastas

# Run orchestrator (interactive)
node orchestrator.js

# For verbose output
node orchestrator.js --verbose
```

**First-Time Setup:**
Both orchestrators will guide you through creating worktrees on first run. Just follow the prompts.

---

## Architecture Overview

### Dependency Graph
```
START
 ├─→ Task 1: Create Button Component (INDEPENDENT)
 │    └─→ Output: route-config.json
 │
 ├─→ Task 3: Create 5 API Endpoints (INDEPENDENT)
 │    └─→ Output: api-endpoints.json
 │
 └─→ Task 2: Create Edit Route (DEPENDS ON TASK 1)
      └─→ Waits for: route-config.json from Task 1
      └─→ Output: route-output.json
```

### Execution Flow (5 Phases)
1. **Create**: Git worktrees isolated for each task
2. **Show Independent**: Display prompts for Task 1 & 3 (start simultaneously)
3. **Wait for Dependencies**: Poll every 5 seconds for Task 1 completion
4. **Show Dependent**: Display Task 2 prompt (only after Task 1 done)
5. **Report**: Summary of all completions and merge instructions

### Workspace Structure
```
c:\Projetos\Fer-particular\all-pastas\
├── orchestrate.ps1              # PowerShell orchestrator
├── orchestrator.js              # Node.js orchestrator
├── TASKS.md                     # Architecture documentation
├── prompts/
│   ├── task-1-button.md         # Task 1 instructions (independent)
│   ├── task-2-edit-route.md     # Task 2 instructions (dependent)
│   └── task-3-api.md            # Task 3 instructions (independent)
├── worktrees/                   # Isolated git environments (created at runtime)
│   ├── feature-button/
│   ├── feature-edit-route/
│   └── feature-api/
├── repo1/                       # Backend (Express.js)
├── repo2/                       # Frontend (Angular)
└── README.md                    # This file
```

---

## Prerequisites

### Minimum Requirements
- **Git** (>=2.31.0) - Required for worktree functionality
- **Windows PowerShell 5.1+** OR **Node.js 16+**
- One of:
  - `powershell.exe` (built-in on Windows 10/11)
  - `node` + `npm` (https://nodejs.org)

### Verify Installation
```powershell
# Check Git
git --version

# Check PowerShell (Windows)
$PSVersionTable.PSVersion

# Check Node (if using Node.js option)
node --version
npm --version
```

---

## Detailed Execution Guide

### Step 1: Initialize Orchestrator
```powershell
# First time only - creates worktrees and initial structure
.\orchestrate.ps1 -Init
```

**What Happens:**
- Creates 3 git worktrees: `feature-button`, `feature-edit-route`, `feature-api`
- Validates repo structure (repo1/repo2 directories exist)
- Sets up polling configuration (5-second intervals, 10-minute timeout)

### Step 2: Run Orchestrator
```powershell
# Interactive mode - prompts for each step
.\orchestrate.ps1

# Output will show:
# ✓ Phase 1: Worktrees created
# ✓ Phase 2: Task 1 & 3 prompts displayed
# ⏳ Phase 3: Polling for Task 1 completion...
# ✓ Phase 4: Task 2 prompt displayed (after Task 1 done)
# ✓ Phase 5: Final report with merge instructions
```

### Step 3: Handle Agent Prompts

**For Task 1 & 3 (Displayed Simultaneously):**
1. Open both prompts in separate windows
2. Can work in parallel - no coordination needed
3. Read instructions from task file
4. Complete work in respective worktrees
5. Agent creates `route-config.json` (Task 1) or `api-endpoints.json` (Task 3) when done

**For Task 2 (After Task 1 Completes):**
1. Orchestrator automatically detects Task 1 completion
2. Displays Task 2 prompt in same window
3. Agent has access to Task 1's `route-config.json`
4. Completes work using Task 1's output
5. Creates `route-output.json` when done

### Step 4: Merge Changes

After all tasks complete:
```powershell
# Orchestrator provides merge commands:
cd repo2
git merge feature-button
git merge feature-edit-route

cd ../repo1
git merge feature-api
```

### Step 5: Cleanup (Optional)
```powershell
# Remove worktrees after successful merge
.\orchestrate.ps1 -Cleanup

# Or manual cleanup:
git worktree remove worktrees/feature-button
git worktree remove worktrees/feature-edit-route
git worktree remove worktrees/feature-api
```

---

## Task Specifications

### Task 1: Create Button Component (Frontend)
**Location**: `worktrees/feature-button/repo2/`  
**Status File**: `route-config.json`  
**Description**: Create a new `NewTextComponent` with styling

**Outputs** (when complete):
```json
{
  "task": "task-1",
  "component": "NewTextComponent",
  "path": "src/app/new-text",
  "route": "/new-text",
  "completed": true,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Requirements**:
- Component file: `new-text.component.ts`
- Template file: `new-text.component.html`
- Styles file: `new-text.component.scss`
- Module export in `app.module.ts`

---

### Task 2: Create Edit Route (Frontend) - **DEPENDS ON TASK 1**
**Location**: `worktrees/feature-edit-route/repo2/`  
**Status File**: `route-output.json`  
**Dependency**: Requires `route-config.json` from Task 1  
**Description**: Create `EditTextComponent` using Task 1's routing configuration

**Polling Configuration:**
- Checks every 5 seconds for `route-config.json`
- Max wait time: 10 minutes
- Fails gracefully if timeout exceeded

**Outputs** (when complete):
```json
{
  "task": "task-2",
  "component": "EditTextComponent",
  "path": "src/app/edit-text",
  "route": "/edit-text",
  "reliesOn": "route-config.json",
  "completed": true,
  "timestamp": "2024-01-15T10:35:00Z"
}
```

---

### Task 3: Create API Endpoints (Backend)
**Location**: `worktrees/feature-api/repo1/`  
**Status File**: `api-endpoints.json`  
**Description**: Create 5 RESTful endpoints in Express.js

**Outputs** (when complete):
```json
{
  "task": "task-3",
  "endpoints": [
    "GET /api/items",
    "POST /api/items",
    "GET /api/items/:id",
    "PUT /api/items/:id",
    "DELETE /api/items/:id"
  ],
  "completed": true,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## Advanced Usage

### Command-Line Flags

**PowerShell:**
```powershell
# Initialize and auto-create worktrees
.\orchestrate.ps1 -Init

# Run with verbose logging
.\orchestrate.ps1 -Verbose

# Clean up all worktrees
.\orchestrate.ps1 -Cleanup

# Combine flags
.\orchestrate.ps1 -Init -Verbose
```

**Node.js:**
```bash
# Verbose output
node orchestrator.js --verbose

# With debugging
NODE_DEBUG=* node orchestrator.js
```

### Environment Variables
```powershell
# Set polling interval (milliseconds)
$env:POLL_INTERVAL = 3000

# Set max wait time (seconds)
$env:POLL_MAX_WAIT = 300

# Then run
.\orchestrate.ps1
```

### Manual Polling Check
```powershell
# Check Task 1 completion
Test-Path "worktrees/feature-button/route-config.json"

# Check Task 3 completion
Test-Path "worktrees/feature-api/api-endpoints.json"

# Check Task 2 completion
Test-Path "worktrees/feature-edit-route/route-output.json"
```

---

## Troubleshooting

### Issue 1: "Git worktree add failed"
**Symptoms**: Error during Phase 1 (Create Worktrees)  
**Cause**: Git branch name already exists  
**Solution**:
```powershell
# Remove existing worktrees
git worktree remove worktrees/feature-button --force
git worktree remove worktrees/feature-edit-route --force
git worktree remove worktrees/feature-api --force

# Remove stale branches
git branch -D feature-button
git branch -D feature-edit-route
git branch -D feature-api

# Re-run orchestrator
.\orchestrate.ps1 -Init
```

### Issue 2: "Task 2 timeout reached"
**Symptoms**: Orchestrator waits 10 minutes but Task 1 never completes  
**Cause**: Task 1 agent didn't create `route-config.json`  
**Solution**:
```powershell
# Check if Task 1 actually completed
Test-Path "worktrees/feature-button/route-config.json"

# If file doesn't exist:
# 1. Review Task 1 prompt: .\prompts\task-1-button.md
# 2. Manually create route-config.json with required structure
# 3. Resume orchestrator (it will detect the file)
```

### Issue 3: "Merge conflicts after git merge"
**Symptoms**: Git merge fails with conflicts  
**Cause**: Multiple agents edited same file  
**Solution**:
```powershell
# View conflicts
git status

# Open file and manually resolve conflicts
# Then:
git add .
git commit -m "Merge feature-button: resolve conflicts"
```

### Issue 4: "PowerShell execution policy blocking script"
**Symptoms**: Error "cannot be loaded because running scripts is disabled on this system"  
**Cause**: Windows execution policy restriction  
**Solution** (Temporary - Current Session Only):
```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force
.\orchestrate.ps1
```

**Solution** (Permanent):
```powershell
# Run PowerShell as Administrator
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Issue 5: "Node.js not found"
**Symptoms**: Error "command not found: node" or "'node' is not recognized"  
**Cause**: Node.js not installed or not in PATH  
**Solution**:
```bash
# Install Node.js from https://nodejs.org (LTS version)
# Then verify:
node --version

# Or use PowerShell version instead:
.\orchestrate.ps1
```

### Issue 6: "Repo structure not found"
**Symptoms**: Orchestrator fails to find repo1 or repo2  
**Cause**: Not running from correct directory  
**Solution**:
```powershell
# Verify you're in correct workspace
Get-Location
# Should show: C:\Projetos\Fer-particular\all-pastas

# List content
Get-ChildItem

# Should show: repo1, repo2, orchestrate.ps1, TASKS.md, etc.

# If wrong location:
cd c:\Projetos\Fer-particular\all-pastas
.\orchestrate.ps1
```

---

## Status File Format Reference

### route-config.json (Task 1 Output)
```json
{
  "task": "task-1",
  "component": "NewTextComponent",
  "path": "src/app/new-text",
  "route": "/new-text",
  "completed": true,
  "timestamp": "2024-01-15T10:30:00Z",
  "createdBy": "agent-task-1"
}
```

### api-endpoints.json (Task 3 Output)
```json
{
  "task": "task-3",
  "endpoints": [
    "GET /api/items",
    "POST /api/items",
    "GET /api/items/:id",
    "PUT /api/items/:id",
    "DELETE /api/items/:id"
  ],
  "completed": true,
  "timestamp": "2024-01-15T10:30:00Z",
  "createdBy": "agent-task-3"
}
```

### route-output.json (Task 2 Output)
```json
{
  "task": "task-2",
  "component": "EditTextComponent",
  "path": "src/app/edit-text",
  "route": "/edit-text",
  "reliesOn": "route-config.json",
  "completed": true,
  "timestamp": "2024-01-15T10:35:00Z",
  "createdBy": "agent-task-2"
}
```

---

## File Reference

| File | Purpose | Lines | Status |
|------|---------|-------|--------|
| `orchestrate.ps1` | PowerShell orchestrator | 550+ | ✅ Ready |
| `orchestrator.js` | Node.js orchestrator | 390+ | ✅ Ready |
| `TASKS.md` | Architecture documentation | 150 | ✅ Ready |
| `prompts/task-1-button.md` | Task 1 instructions | 400 | ✅ Ready |
| `prompts/task-2-edit-route.md` | Task 2 instructions | 550 | ✅ Ready |
| `prompts/task-3-api.md` | Task 3 instructions | 350 | ✅ Ready |
| `worktrees/feature-button/` | Task 1 workspace | — | Created at runtime |
| `worktrees/feature-edit-route/` | Task 2 workspace | — | Created at runtime |
| `worktrees/feature-api/` | Task 3 workspace | — | Created at runtime |

---

## Best Practices

### For System Operators
1. **Always run from workspace root**: `c:\Projetos\Fer-particular\all-pastas\`
2. **Read TASKS.md first**: Understand architecture before running
3. **Check repo status before running**: Ensure main branches are clean
4. **Save work on main branches**: Orchestrator creates feature branches, don't commit to them
5. **Use -Verbose flag for debugging**: Easier to troubleshoot issues

### For Task Agents
1. **Task 1 & 3 agents**: Can work truly in parallel, but display order is sequential
2. **Task 2 agent**: Always runs after Task 1 - use its `route-config.json` as input
3. **File creation**: Ensure status JSON files are created in repository roots
4. **Git commits**: Commit all changes in your worktree before signaling completion
5. **Timestamps**: Include ISO-8601 timestamp in status files

### For Dependency Management
1. **Polling frequency**: 5 seconds is optimal (not too aggressive, not too slow)
2. **Max timeout**: 10 minutes allows for complex manual work
3. **File location**: Status files go in repository root (repo1/ or repo2/)
4. **Atomic signals**: Create status file only AFTER all work is committed
5. **Retry logic**: If Task 2 fails, Task 1 can be re-run for new `route-config.json`

---

## Example Successful Session

```
PowerShell Console Output:
═══════════════════════════════════════════════════════════════

🔧 Multi-Agent Orchestration System
Starting at: 2024-01-15 10:30:00

Phase 1: Creating Git Worktrees
─────────────────────────────────────────────────────────────
✓ feature-button worktree created
✓ feature-edit-route worktree created
✓ feature-api worktree created

Phase 2: Display Independent Tasks (1 & 3)
─────────────────────────────────────────────────────────────
📋 Task 1 Instructions (Feature Button):
   Location: worktrees/feature-button/repo2
   Instructions in: prompts/task-1-button.md
   Output signal: route-config.json

📋 Task 3 Instructions (API Endpoints):
   Location: worktrees/feature-api/repo1
   Instructions in: prompts/task-3-api.md
   Output signal: api-endpoints.json

[Press ENTER to continue...]

Phase 3: Waiting for Task 1 Completion
─────────────────────────────────────────────────────────────
⏳ Polling for route-config.json...
   Attempt 1/120... [not found]
   Attempt 2/120... [not found]
   Attempt 15/120... ✓ FOUND!

Phase 4: Display Dependent Task (2)
─────────────────────────────────────────────────────────────
📋 Task 2 Instructions (Edit Route):
   Location: worktrees/feature-edit-route/repo2
   Dependency: Task 1's route-config.json ✓ READY
   Instructions in: prompts/task-2-edit-route.md
   Output signal: route-output.json

[Press ENTER to continue...]

Phase 5: Final Report
─────────────────────────────────────────────────────────────
📊 Orchestration Complete!

Task Results:
  ✓ Task 1 (Button): COMPLETED (1:34 pm)
  ⏳ Task 3 (API): IN PROGRESS
  ⏳ Task 2 (Edit): IN PROGRESS

Merge Commands:
  cd repo2
  git merge feature-button
  git merge feature-edit-route
  
  cd repo1
  git merge feature-api

Next: Monitor Task 2 & 3 completion, then merge branches

═══════════════════════════════════════════════════════════════
```

---

## Next Steps After Completion

### 1. Verify All Outputs
```powershell
# Confirm status files exist
Test-Path "worktrees/feature-button/route-config.json"
Test-Path "worktrees/feature-edit-route/route-output.json"
Test-Path "worktrees/feature-api/api-endpoints.json"
```

### 2. Review Changes
```bash
# Check what changed in each branch
cd repo2
git log main..feature-button --oneline
git log main..feature-edit-route --oneline

cd ../repo1
git log main..feature-api --oneline
```

### 3. Merge to Main
```bash
# Merge in order (Task 1 first, then Task 2 can use it)
cd repo2
git merge feature-button
git merge feature-edit-route

cd ../repo1
git merge feature-api
```

### 4. Test Integration
```bash
# Run both services
cd repo2
ng serve &

cd ../repo1
npm run dev &

# Test in browser: http://localhost:4200
```

### 5. Cleanup Worktrees
```powershell
# After successful merge
.\orchestrate.ps1 -Cleanup

# Or manually:
git worktree remove worktrees/feature-button
git worktree remove worktrees/feature-edit-route
git worktree remove worktrees/feature-api
```

---

## Support & Documentation

**Architecture Questions?** → See `TASKS.md`  
**Task Instructions?** → See `prompts/task-*.md`  
**System Issues?** → See Troubleshooting section above  
**Code Details?** → Review `orchestrate.ps1` or `orchestrator.js`

---

**Last Updated**: January 2024  
**Version**: 1.0.0 - Fully Functional  
**Status**: ✅ Production Ready
