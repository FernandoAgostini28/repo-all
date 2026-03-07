# Multi-Agent Task Orchestrator (PowerShell)
# 
# Coordinates parallel task execution with dependency management using git worktrees.
# - Independent tasks (Task 1, Task 3) execute in parallel
# - Dependent tasks (Task 2) wait for upstream dependencies before starting
# - Each task runs in its own git worktree for isolation
# 
# Usage: .\orchestrate.ps1 [-Verbose] [-Init] [-Cleanup]

param(
    [switch]$Verbose = $false,
    [switch]$Init = $false,
    [switch]$Cleanup = $false
)

# ============================================================================
# Configuration
# ============================================================================

$Config = @{
    WorkspaceRoot   = "c:\Projetos\Fer-particular\all-pastas"
    PromptsDir      = "c:\Projetos\Fer-particular\all-pastas\prompts"
    WorktreesDir    = "c:\Projetos\Fer-particular\all-pastas\worktrees"
    RepoRoot        = "c:\Projetos\Fer-particular\all-pastas"
    PollInterval    = 5000  # milliseconds
    PollMaxAttempts = 120  # 10 minutes total
    Verbose         = $Verbose
}

# Task definitions
$Tasks = @{
    'task-1-button'     = @{
        Name             = 'Frontend Button Creation'
        DependsOn        = @()
        WorktreePath     = 'feature-add-create-button'
        Repo             = 'repo2'
        PromptFile       = 'task-1-button.md'
        CompletionSignal = 'route-config.json'
    }
    'task-2-edit-route' = @{
        Name             = 'Frontend Edit Route'
        DependsOn        = @('task-1-button')
        RequiredFiles    = @('c:\Projetos\Fer-particular\all-pastas\repo2\src\app\route-config.json')
        WorktreePath     = 'feature-edit-text-route'
        Repo             = 'repo2'
        PromptFile       = 'task-2-edit-route.md'
        CompletionSignal = 'route-output.json'
    }
    'task-3-api'        = @{
        Name             = 'Backend API Endpoints'
        DependsOn        = @()
        WorktreePath     = 'feature-text-api'
        Repo             = 'repo1'
        PromptFile       = 'task-3-api.md'
        CompletionSignal = 'api-endpoints.json'
    }
}

# ============================================================================
# Logging Functions
# ============================================================================

function Write-Log {
    param(
        [string]$Message,
        [string]$Level = "INFO"
    )
    
    $timestamp = Get-Date -Format "HH:mm:ss"
    $color = @{
        "INFO"    = "White"
        "SUCCESS" = "Green"
        "WARN"    = "Yellow"
        "ERROR"   = "Red"
        "DEBUG"   = "DarkGray"
    }
    
    Write-Host "[$timestamp] [$Level] " -NoNewline -ForegroundColor $color[$Level]
    Write-Host $Message
}

function Write-Debug-Log {
    param([string]$Message)
    
    if ($Config.Verbose) {
        Write-Log $Message -Level "DEBUG"
    }
}

function Write-Section {
    param([string]$Title)
    
    Write-Host ""
    Write-Host ("=" * 70) -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Cyan
    Write-Host ("=" * 70) -ForegroundColor Cyan
    Write-Host ""
}

# ============================================================================
# File Utilities
# ============================================================================

function Get-FileExists {
    param([string]$FilePath)
    return Test-Path -Path $FilePath -PathType Leaf
}

function Get-DirectoryExists {
    param([string]$DirectoryPath)
    return Test-Path -Path $DirectoryPath -PathType Container
}

function Read-FileContent {
    param([string]$FilePath)
    
    try {
        return Get-Content -Path $FilePath -Raw -Encoding UTF8
    }
    catch {
        Write-Log "Error reading file ${FilePath}: $_" -Level "ERROR"
        return $null
    }
}

function Write-FileContent {
    param(
        [string]$FilePath,
        [string]$Content
    )
    
    try {
        $dir = Split-Path -Parent $FilePath
        if (-not (Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
        }
        Set-Content -Path $FilePath -Value $Content -Encoding UTF8
        return $true
    }
    catch {
        Write-Log "Error writing file ${FilePath}: $_" -Level "ERROR"
        return $false
    }
}

# ============================================================================
# Git Functions
# ============================================================================

function Invoke-GitCommand {
    param(
        [string]$Command,
        [string]$WorkingDirectory = $Config.RepoRoot
    )
    
    try {
        Push-Location $WorkingDirectory
        $result = Invoke-Expression $Command
        Pop-Location
        
        Write-Debug-Log "Git command: $Command → Success"
        return $result
    }
    catch {
        Write-Log "Git command failed: $Command`n$_" -Level "ERROR"
        throw $_
    }
}

function New-Worktree {
    param(
        [string]$TaskId,
        [string]$WorktreeName,
        [string]$Repo
    )
    
    $worktreePath = Join-Path $Config.WorktreesDir $WorktreeName | Join-Path -ChildPath $Repo
    
    Write-Log "Creating git worktree for $TaskId..."
    Write-Log "  Path: $worktreePath"
    
    try {
        $newBranch = "$WorktreeName-$(Get-Date -Format 'yyyyMMddHHmmss')"
        $command = "git worktree add '$worktreePath' -b '$newBranch'"
        
        Invoke-GitCommand -Command $command | Out-Null
        
        Write-Log "✅ Worktree created successfully" -Level "SUCCESS"
        return $worktreePath
    }
    catch {
        Write-Log "❌ Failed to create worktree: $_" -Level "ERROR"
        throw $_
    }
}

function Remove-Worktree {
    param([string]$WorktreePath)
    
    try {
        $command = "git worktree remove '$worktreePath' --force"
        Invoke-GitCommand -Command $command | Out-Null
        Write-Log "✅ Worktree removed: $worktreePath" -Level "SUCCESS"
        return $true
    }
    catch {
        Write-Log "⚠️ Could not remove worktree (may be ok): $_" -Level "WARN"
        return $false
    }
}

# ============================================================================
# Task Status Functions
# ============================================================================

function Get-TaskStatusFile {
    param([string]$TaskId)
    return Join-Path $Config.WorktreesDir "$TaskId.status.json"
}

function Set-TaskStatus {
    param(
        [string]$TaskId,
        [string]$Status,
        [hashtable]$Metadata = @{}
    )
    
    $statusFile = Get-TaskStatusFile -TaskId $TaskId
    
    $statusData = @{
        TaskId    = $TaskId
        Status    = $Status
        Timestamp = (Get-Date -Format O)
    } + $Metadata
    
    $json = $statusData | ConvertTo-Json
    Write-FileContent -FilePath $statusFile -Content $json
    
    Write-Log "Status [$TaskId]: $Status"
}

function Get-TaskStatus {
    param([string]$TaskId)
    
    $statusFile = Get-TaskStatusFile -TaskId $TaskId
    
    if (-not (Get-FileExists -FilePath $statusFile)) {
        return $null
    }
    
    try {
        $json = Read-FileContent -FilePath $statusFile
        return $json | ConvertFrom-Json
    }
    catch {
        Write-Debug-Log "Could not parse status file: $_"
        return $null
    }
}

# ============================================================================
# Task Execution Functions
# ============================================================================

function Test-DependenciesSatisfied {
    param([string]$TaskId)
    
    $task = $Tasks[$TaskId]
    
    if (-not $task.DependsOn -or $task.DependsOn.Count -eq 0) {
        Write-Debug-Log "$TaskId: No dependencies"
        return $true
    }
    
    if ($task.RequiredFiles) {
        foreach ($filePath in $task.RequiredFiles) {
            Write-Debug-Log "Checking for: $filePath"
            if (-not (Get-FileExists -FilePath $filePath)) {
                return $false
            }
        }
    }
    
    return $true
}

function Wait-ForDependencies {
    param(
        [string]$TaskId,
        [int]$MaxWaitSeconds = 600
    )
    
    $startTime = Get-Date
    $attempts = 0
    
    while ($attempts -lt $Config.PollMaxAttempts) {
        if (Test-DependenciesSatisfied -TaskId $TaskId) {
            Write-Log "✅ Dependencies satisfied for $TaskId" -Level "SUCCESS"
            return $true
        }
        
        $attempts++
        $elapsed = [int]((Get-Date) - $startTime).TotalSeconds
        $upstreamTasks = $Tasks[$TaskId].DependsOn -join ', '
        
        Write-Log "⏳ Waiting for dependencies ($upstreamTasks)... [$elapsed`s elapsed, attempt $attempts/$($Config.PollMaxAttempts)]"
        
        Start-Sleep -Milliseconds $Config.PollInterval
    }
    
    Write-Log "❌ Dependencies not satisfied after $MaxWaitSeconds seconds" -Level "ERROR"
    return $false
}

# ============================================================================
# Prompt Display
# ============================================================================

function Show-TaskPrompt {
    param([string]$TaskId)
    
    $task = $Tasks[$TaskId]
    $promptPath = Join-Path $Config.PromptsDir $task.PromptFile
    
    if (-not (Get-FileExists -FilePath $promptPath)) {
        Write-Log "Prompt file not found: $promptPath" -Level "ERROR"
        return
    }
    
    Write-Section "PROMPT FOR $($TaskId.ToUpper())"
    Write-Host "Task: $($task.Name)`n"
    
    $promptContent = Read-FileContent -FilePath $promptPath
    Write-Host $promptContent
    
    Write-Section "END OF PROMPT FOR $($TaskId.ToUpper())"
}

# ============================================================================
# Reporting
# ============================================================================

function Show-SummaryReport {
    Write-Section "TASK EXECUTION SUMMARY"
    
    Write-Host "Task Status Overview:`n"
    
    $completed = 0
    $failed = 0
    $pending = 0
    
    foreach ($taskId in $Tasks.Keys) {
        $status = Get-TaskStatus -TaskId $taskId
        
        if (-not $status) {
            Write-Host "  ❓ $taskId`: Pending (not started)"
            $pending++
        }
        elseif ($status.Status -eq 'completed') {
            Write-Host "  ✅ $taskId`: Completed ($($status.Timestamp))"
            $completed++
        }
        elseif ($status.Status -eq 'failed') {
            Write-Host "  ❌ $taskId`: Failed ($($status.Timestamp))"
            $failed++
        }
        else {
            Write-Host "  ⏳ $taskId`: In Progress ($($status.Timestamp))"
        }
    }
    
    Write-Host "`nSummary: $completed completed, $failed failed, $pending not started"
    Write-Host "`nWorktree Locations:`n"
    
    foreach ($taskId in $Tasks.Keys) {
        $task = $Tasks[$taskId]
        $worktreePath = Join-Path $Config.WorktreesDir $task.WorktreePath | Join-Path -ChildPath $task.Repo
        Write-Host "  $taskId`: $worktreePath"
    }
    
    Write-Host "`n📋 Next Steps:"
    Write-Host "  1. Review task completion status above"
    Write-Host "  2. For any failed tasks, fix issues and re-run"
    Write-Host "  3. After all tasks complete, merge worktrees to main:"
    Write-Host "     git worktree remove <path> --force  (to clean up worktrees)"
    Write-Host "  4. Merge feature branches to main:"
    Write-Host "     git checkout main"
    Write-Host "     git merge feature-add-create-button"
    Write-Host "     git merge feature-edit-text-route"
    Write-Host "     git merge feature-text-api"
}

# ============================================================================
# User Interaction
# ============================================================================

function Request-Confirmation {
    param([string]$Question)
    
    $response = Read-Host -Prompt $Question
    
    return $response -eq 'yes' -or $response -eq 'y'
}

# ============================================================================
# Orchestration
# ============================================================================

function Start-Orchestration {
    Write-Section "MULTI-AGENT TASK ORCHESTRATOR STARTING"
    
    Write-Host "Configuration:"
    Write-Host "  Workspace: $($Config.RepoRoot)"
    Write-Host "  Prompts Dir: $($Config.PromptsDir)"
    Write-Host "  Worktrees Dir: $($Config.WorktreesDir)"
    Write-Host "  Poll Interval: $($Config.PollInterval)ms"
    Write-Host "  Verbose Logging: $($Config.Verbose)`n"
    
    # Validate prerequisites
    Write-Log "Validating prerequisites..."
    
    if (-not (Get-DirectoryExists -DirectoryPath $Config.PromptsDir)) {
        Write-Log "Prompts directory not found: $($Config.PromptsDir)" -Level "ERROR"
        exit 1
    }
    
    if (-not (Get-DirectoryExists -DirectoryPath $Config.WorktreesDir)) {
        New-Item -ItemType Directory -Path $Config.WorktreesDir -Force | Out-Null
        Write-Log "Created worktrees directory: $($Config.WorktreesDir)"
    }
    
    Write-Log "✅ Prerequisites validated`n" -Level "SUCCESS"
    
    # Phase 1: Create worktrees
    Write-Section "PHASE 1: CREATE WORKTREES"
    
    $worktreePaths = @{}
    
    foreach ($taskId in $Tasks.Keys) {
        try {
            $task = $Tasks[$taskId]
            Set-TaskStatus -TaskId $taskId -Status "created"
            $wtPath = New-Worktree -TaskId $taskId -WorktreeName $task.WorktreePath -Repo $task.Repo
            $worktreePaths[$taskId] = $wtPath
        }
        catch {
            Write-Log "Failed to create worktree for $taskId`: $_" -Level "ERROR"
            Set-TaskStatus -TaskId $taskId -Status "failed" -Metadata @{ Error = "Worktree creation failed" }
        }
    }
    
    # Phase 2: Display prompts
    Write-Section "PHASE 2: TASK PROMPTS"
    
    Write-Host "The following prompts will be shown for each agent to execute.`n"
    Write-Host "📌 IMPORTANT NOTES:" -ForegroundColor Cyan
    Write-Host "  • Each task should be given to a separate agent/engineer"
    Write-Host "  • Independent tasks (Task 1, Task 3) can start immediately in parallel"
    Write-Host "  • Dependent tasks (Task 2) will automatically wait for requirements`n"
    
    # Show Task 1
    Write-Host "✅ Task 1 can start immediately (Independent)`n"
    Show-TaskPrompt -TaskId "task-1-button"
    
    # [CUSTOM] Exibir links de teste antes de confirmar conclusão
    Write-Host "`n🔗 LINKS DE TESTE (TASK 1):" -ForegroundColor Cyan
    Write-Host "   - Backend:  http://localhost:3001/api/comida-alema"
    Write-Host "   - Frontend: http://localhost:4201/admin/pratos-alemaes"
    Write-Host ""

    if (Request-Confirmation "Agent 1: Have you validated the links above and completed Task 1? (yes/no): ") {
        Set-TaskStatus -TaskId "task-1-button" -Status "in-progress"
    }
    
    # Show Task 3
    Write-Host "`n✅ Task 3 can start immediately (Independent)`n"
    Show-TaskPrompt -TaskId "task-3-api"
    
    if (Request-Confirmation "Agent 3: Have you completed Task 3? (yes/no): ") {
        Set-TaskStatus -TaskId "task-3-api" -Status "in-progress"
    }
    
    # Wait for dependencies
    Write-Section "PHASE 3: DEPENDENCY CHECKING"
    
    Write-Log "⏳ Waiting for Task 1 to complete before starting Task 2..."
    Set-TaskStatus -TaskId "task-2-edit-route" -Status "waiting"
    
    $hasDeps = Wait-ForDependencies -TaskId "task-2-edit-route"
    
    if (-not $hasDeps) {
        Write-Log "❌ Task 2 dependencies not met. Cannot proceed." -Level "ERROR"
        Set-TaskStatus -TaskId "task-2-edit-route" -Status "failed" -Metadata @{ Error = "Dependencies not satisfied" }
    }
    else {
        # Show Task 2
        Write-Section "PHASE 4: DEPENDENT TASK"
        
        Write-Host "✅ Task 1 complete! Task 2 dependencies satisfied.`n"
        Show-TaskPrompt -TaskId "task-2-edit-route"
        
        if (Request-Confirmation "Agent 2: Have you completed Task 2? (yes/no): ") {
            Set-TaskStatus -TaskId "task-2-edit-route" -Status "in-progress"
        }
    }
    
    # Phase 5: Summary
    Write-Section "PHASE 5: COMPLETION"
    
    foreach ($taskId in $Tasks.Keys) {
        $status = Get-TaskStatus -TaskId $taskId
        if ($status -and $status.Status -eq 'in-progress') {
            Set-TaskStatus -TaskId $taskId -Status "completed"
        }
    }
    
    Show-SummaryReport
    
    Write-Log "Orchestration complete!" -Level "SUCCESS"
}

# ============================================================================
# Cleanup
# ============================================================================

function Invoke-Cleanup {
    Write-Section "CLEANUP"
    
    if ($Cleanup) {
        Write-Log "Removing all worktrees..."
        
        foreach ($taskId in $Tasks.Keys) {
            $task = $Tasks[$taskId]
            $worktreePath = Join-Path $Config.WorktreesDir $task.WorktreePath | Join-Path -ChildPath $task.Repo
            Remove-Worktree -WorktreePath $worktreePath
        }
        
        Write-Log "Cleanup complete" -Level "SUCCESS"
    }
    else {
        Write-Log "To cleanup worktrees, run: .\orchestrate.ps1 -Cleanup"
    }
}

# ============================================================================
# Main Entry Point
# ============================================================================

function Main {
    try {
        if ($Init) {
            Write-Section "INITIALIZATION MODE"
            
            $worktreePaths = @{}
            foreach ($taskId in $Tasks.Keys) {
                try {
                    $task = $Tasks[$taskId]
                    $wtPath = New-Worktree -TaskId $taskId -WorktreeName $task.WorktreePath -Repo $task.Repo
                    $worktreePaths[$taskId] = $wtPath
                }
                catch {
                    Write-Log "Failed for $taskId`: $_" -Level "ERROR"
                }
            }
            
            Write-Host "`n✅ Worktrees initialized. Paths:" -ForegroundColor Green
            foreach ($taskId in $worktreePaths.Keys) {
                Write-Host "  $taskId`: $($worktreePaths[$taskId])"
            }
            
            exit 0
        }
        
        Start-Orchestration
        Invoke-Cleanup
        exit 0
    }
    catch {
        Write-Log "Fatal error: $_" -Level "ERROR"
        Write-Error $_
        exit 1
    }
}

# Run main
Main
