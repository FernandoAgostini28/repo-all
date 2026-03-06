# Task 2: Frontend Edit Route - Agent 2 Prompt

## 🎯 Objective
Create the edit route and EditTextComponent for editing previously created texts. **This task is DEPENDENT on Task 1** - wait for `route-config.json` to exist before starting.

## ⚠️ BLOCKING REQUIREMENT - DO NOT START UNTIL THIS IS TRUE

**Check for dependency file:**
```powershell
# PowerShell - Check if route-config.json exists
if (Test-Path "c:\Projetos\Fer-particular\all-pastas\repo2\src\app\route-config.json") {
    Write-Host "✅ Dependency satisfied - Task 1 complete, proceeding..."
} else {
    Write-Host "⏳ Waiting for Task 1 to complete... route-config.json not found yet"
    Write-Host "   (Task 1 creates the new text button and form)"
    exit 1
}
```

**Or on Linux/Mac:**
```bash
# Bash - Check if route-config.json exists
if [ -f "../../repo2/src/app/route-config.json" ]; then
    echo "✅ Dependency satisfied - Task 1 complete, proceeding..."
else
    echo "⏳ Waiting for Task 1 to complete... route-config.json not found yet"
    exit 1
fi
```

---

## 📋 Step-by-Step Implementation

### Step 1: Verify You're in the Task 2 Worktree
```bash
# You should be in the git worktree for Task 2
# Directory structure: c:\Projetos\Fer-particular\all-pastas\worktrees\feature-edit-text-route\

cd c:\Projetos\Fer-particular\all-pastas\worktrees\feature-edit-text-route\repo2

# Verify git status
git status
git branch  # Should show: * (detached from feature-edit-text-route) or similar
```

### Step 2: Read the Route Configuration from Task 1
The `route-config.json` file created by Task 1 contains the route definitions. Read it to understand what route you need to import.

**File location:** `c:\Projetos\Fer-particular\all-pastas\repo2\src\app\route-config.json`

**Expected content:**
```json
{
  "routes": [
    {
      "path": "new-text",
      "component": "NewTextComponent",
      "module": "AppModule"
    }
  ],
  "notes": "Created by Task 1 - NewTextComponent handles creating new texts"
}
```

If the file exists and is readable, you can proceed.

---

### Step 3: Create EditTextComponent (TypeScript)

**Create file:** `c:\Projetos\Fer-particular\all-pastas\repo2\src\app\edit-text\edit-text.component.ts`

```typescript
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-edit-text',
  templateUrl: './edit-text.component.html',
  styleUrls: ['./edit-text.component.scss'],
  standalone: false
})
export class EditTextComponent implements OnInit {
  textId: string | null = null;
  text: any = {
    title: '',
    content: '',
    created_at: '',
    updated_at: ''
  };
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    // Get textId from route parameter: /edit-text/:id
    this.route.params.subscribe(params => {
      this.textId = params['id'];
      if (this.textId) {
        this.loadText();
      } else {
        this.errorMessage = 'No text ID provided';
      }
    });
  }

  loadText(): void {
    if (!this.textId) return;
    
    this.isLoading = true;
    this.errorMessage = '';

    // Fetch the text from backend
    // Backend endpoint: GET /api/text/:id
    this.http.get(`http://localhost:3000/api/text/${this.textId}`).subscribe({
      next: (response: any) => {
        this.text = response;
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading text:', error);
        this.errorMessage = `Failed to load text: ${error.error?.message || 'Unknown error'}`;
        this.isLoading = false;
      }
    });
  }

  saveChanges(): void {
    if (!this.textId) {
      this.errorMessage = 'Text ID is missing';
      return;
    }

    // Validate fields
    if (!this.text.title.trim()) {
      this.errorMessage = 'Title is required';
      return;
    }

    if (!this.text.content.trim()) {
      this.errorMessage = 'Content is required';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Send update to backend
    // Backend endpoint: POST /api/text/:id/update
    const updateData = {
      title: this.text.title.trim(),
      content: this.text.content.trim()
    };

    this.http.post(`http://localhost:3000/api/text/${this.textId}/update`, updateData).subscribe({
      next: (response: any) => {
        this.successMessage = 'Text updated successfully!';
        this.text = response;
        this.isLoading = false;
        
        // Auto-redirect after 2 seconds
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 2000);
      },
      error: (error: any) => {
        console.error('Error updating text:', error);
        this.errorMessage = `Failed to update: ${error.error?.message || 'Unknown error'}`;
        this.isLoading = false;
      }
    });
  }

  cancelEdit(): void {
    this.router.navigate(['/']);
  }

  deleteText(): void {
    if (!this.textId) return;

    if (!confirm('Are you sure you want to delete this text? This cannot be undone.')) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Send delete to backend
    // Backend endpoint: DELETE /api/text/:id
    this.http.delete(`http://localhost:3000/api/text/${this.textId}`).subscribe({
      next: () => {
        this.successMessage = 'Text deleted successfully. Redirecting...';
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 1500);
      },
      error: (error: any) => {
        console.error('Error deleting text:', error);
        this.errorMessage = `Failed to delete: ${error.error?.message || 'Unknown error'}`;
        this.isLoading = false;
      }
    });
  }
}
```

### Step 4: Create EditTextComponent Template (HTML)

**Create file:** `c:\Projetos\Fer-particular\all-pastas\repo2\src\app\edit-text\edit-text.component.html`

```html
<div class="edit-text-container">
  <div class="edit-text-card">
    <h2>Edit Text</h2>

    <!-- Loading spinner -->
    <div *ngIf="isLoading" class="loading-spinner">
      <p>Loading...</p>
    </div>

    <!-- Error message -->
    <div *ngIf="errorMessage && !isLoading" class="error-message">
      <p>❌ {{ errorMessage }}</p>
    </div>

    <!-- Success message -->
    <div *ngIf="successMessage && !isLoading" class="success-message">
      <p>✅ {{ successMessage }}</p>
    </div>

    <!-- Edit form -->
    <form *ngIf="!isLoading && !successMessage" (ngSubmit)="saveChanges()" class="edit-form">
      <div class="form-group">
        <label for="title">Title:</label>
        <input
          id="title"
          type="text"
          [(ngModel)]="text.title"
          name="title"
          placeholder="Enter text title"
          class="form-input"
          required
        />
      </div>

      <div class="form-group">
        <label for="content">Content:</label>
        <textarea
          id="content"
          [(ngModel)]="text.content"
          name="content"
          placeholder="Enter text content"
          class="form-textarea"
          rows="8"
          required
        ></textarea>
      </div>

      <div class="metadata">
        <small *ngIf="text.created_at">
          Created: {{ text.created_at }}
        </small>
        <small *ngIf="text.updated_at">
          Last Updated: {{ text.updated_at }}
        </small>
      </div>

      <div class="button-group">
        <button type="submit" class="btn btn-save" [disabled]="isLoading">
          💾 Save Changes
        </button>
        <button type="button" class="btn btn-delete" (click)="deleteText()" [disabled]="isLoading">
          🗑️ Delete Text
        </button>
        <button type="button" class="btn btn-cancel" (click)="cancelEdit()" [disabled]="isLoading">
          ❌ Cancel
        </button>
      </div>
    </form>
  </div>
</div>
```

### Step 5: Create EditTextComponent Stylesheet (SCSS)

**Create file:** `c:\Projetos\Fer-particular\all-pastas\repo2\src\app\edit-text\edit-text.component.scss`

```scss
.edit-text-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.edit-text-card {
  width: 100%;
  max-width: 700px;
  background: white;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);

  h2 {
    text-align: center;
    color: #333;
    margin-bottom: 30px;
    font-size: 28px;
  }
}

.loading-spinner {
  text-align: center;
  padding: 40px 20px;
  color: #666;
  font-size: 16px;

  p {
    margin: 0;
  }
}

.error-message {
  background-color: #fee;
  border: 1px solid #fcc;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 20px;
  color: #c33;
  text-align: center;

  p {
    margin: 0;
    font-weight: 500;
  }
}

.success-message {
  background-color: #efe;
  border: 1px solid #cfc;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 20px;
  color: #3c3;
  text-align: center;

  p {
    margin: 0;
    font-weight: 500;
  }
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;

  label {
    font-weight: 600;
    color: #333;
    font-size: 14px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  input,
  textarea {
    padding: 12px 15px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 14px;
    font-family: inherit;
    transition: all 0.3s ease;

    &:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    &:disabled {
      background-color: #f5f5f5;
      cursor: not-allowed;
    }
  }

  textarea {
    resize: vertical;
    min-height: 200px;
  }
}

.metadata {
  display: flex;
  gap: 20px;
  padding: 10px 0;
  border-top: 1px solid #e0e0e0;
  border-bottom: 1px solid #e0e0e0;
  color: #999;
  font-size: 12px;

  small {
    display: block;
  }
}

.button-group {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.btn {
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
  text-align: center;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }
}

.btn-save {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;

  &:hover:not(:disabled) {
    background: linear-gradient(135deg, #5568d3 0%, #6b3d91 100%);
  }
}

.btn-delete {
  background-color: #fee;
  color: #c33;
  border: 2px solid #fcc;

  &:hover:not(:disabled) {
    background-color: #fdd;
    border-color: #faa;
  }
}

.btn-cancel {
  background-color: #f0f0f0;
  color: #666;
  border: 2px solid #e0e0e0;

  &:hover:not(:disabled) {
    background-color: #e0e0e0;
    border-color: #ccc;
  }
}

@media (max-width: 600px) {
  .edit-text-card {
    padding: 20px;

    h2 {
      font-size: 22px;
      margin-bottom: 20px;
    }
  }

  .button-group {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
```

---

### Step 6: Update app.module.ts to Include EditTextComponent

**File location:** `c:\Projetos\Fer-particular\all-pastas\repo2\src\app\app.module.ts`

**What to add:** In the `declarations` array, add `EditTextComponent`

**Current content (example):**
```typescript
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app.component';
import { HelloComponent } from './hello/hello.component';
import { NewTextComponent } from './new-text/new-text.component';
// ADD THIS LINE:
import { EditTextComponent } from './edit-text/edit-text.component';

// ADD THIS ROUTE:
const routes: Routes = [
  { path: 'new-text', component: NewTextComponent },
  { path: 'edit-text/:id', component: EditTextComponent }  // NEW ROUTE
];

@NgModule({
  declarations: [
    AppComponent,
    HelloComponent,
    NewTextComponent,
    EditTextComponent  // ADD THIS
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    RouterModule.forRoot(routes)
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
```

**Changes to make:**
1. Add import for EditTextComponent
2. Add route for `edit-text/:id` path
3. Add EditTextComponent to declarations array

---

### Step 7: Create route-output.json (Completion Signal)

After successfully creating the EditTextComponent and updating app.module.ts, create a completion signal file:

**Create file:** `c:\Projetos\Fer-particular\all-pastas\repo2\src\app\route-output.json`

```json
{
  "status": "complete",
  "task": "task-2-edit-route",
  "completed_at": "2026-03-06",
  "components_created": [
    "EditTextComponent"
  ],
  "routes_added": [
    {
      "path": "edit-text/:id",
      "component": "EditTextComponent"
    }
  ],
  "notes": "Edit route and component created successfully. Backend API endpoints should already exist from Task 3."
}
```

---

## 🧪 Testing Instructions

### Test 1: Start the Angular Development Server
```bash
cd c:\Projetos\Fer-particular\all-pastas\repo2
ng serve
# Wait for compilation and see: "Compiled successfully. ✔ 1245 files in 5432 ms"
```

App should be available at: `http://localhost:4200`

### Test 2: Create a Text Using Task 1's Button
1. Navigate to http://localhost:4200
2. Click the "Create New Text" button (created by Task 1)
3. Fill in title: "Test Article"
4. Fill in content: "This is a test article for editing"
5. Submit the form
6. **Note the text ID** that appears in the success message or URL

### Test 3: Manually Test Edit Route (Without button click)
```
Navigate to: http://localhost:4200/edit-text/1
(Replace 1 with actual text ID from Step 2)
```

Expected behavior:
- Edit form should load
- Title and content should be populated
- Metadata (created_at, updated_at) should display
- Save/Delete/Cancel buttons should be visible

### Test 4: Test Save Functionality
1. In the edit form, modify the title
2. Modify the content
3. Click "Save Changes"
4. Expected: See success message and auto-redirect to home page

### Test 5: Test Delete Functionality
1. Navigate back to edit route for any text
2. Click "Delete Text"
3. Confirm deletion in popup
4. Expected: Text deleted, success message, redirect to home

### Test 6: Verify Backend Communication
Open browser DevTools (F12) → Network tab:
1. Edit a text and click Save
2. Look for POST request to: `http://localhost:3000/api/text/{id}/update`
3. Expected response status: **200** with updated text object
4. Request payload should contain: `{ title: "...", content: "..." }`

---

## ✅ Verification Checklist

Before marking Task 2 as complete, verify:

- [ ] All 3 component files created:
  - [ ] `edit-text.component.ts`
  - [ ] `edit-text.component.html`
  - [ ] `edit-text.component.scss`
  
- [ ] `app.module.ts` updated:
  - [ ] EditTextComponent imported
  - [ ] EditTextComponent in declarations array
  - [ ] Route added: `{ path: 'edit-text/:id', component: EditTextComponent }`
  - [ ] RouterModule.forRoot(routes) configured
  - [ ] FormsModule imported
  
- [ ] Application builds without errors:
  - [ ] `ng serve` completes successfully
  - [ ] No console errors
  - [ ] No compilation warnings
  
- [ ] Edit route works:
  - [ ] Can navigate to `/edit-text/1` (or any valid ID)
  - [ ] Form loads with existing text data
  - [ ] Can modify title and content
  - [ ] Save button submits to backend
  - [ ] Delete button removes text
  - [ ] Cancel button returns to home
  
- [ ] Backend integration verified:
  - [ ] POST `/api/text/:id/update` returns 200
  - [ ] DELETE `/api/text/:id` returns 200
  - [ ] GET `/api/text/:id` returns text data
  
- [ ] `route-output.json` created as completion signal

---

## 📝 Completion Summary

When all checks pass, commit your work:

```bash
cd c:\Projetos\Fer-particular\all-pastas\worktrees\feature-edit-text-route\repo2

git add .
git commit -m "Task 2: Add edit text route and EditTextComponent with save/delete functionality"

echo "✅ Task 2 Complete!"
```

---

## ⚡ Important Notes

1. **Dependency:** This task could not start until `route-config.json` existed (created by Task 1)
2. **API Calls:** All API endpoints (`GET /api/text/:id`, `POST /api/text/:id/update`, `DELETE /api/text/:id`) should already exist from Task 3
3. **Two-way Binding:** Uses `[(ngModel)]` - ensure FormsModule is imported in app.module.ts
4. **Error Handling:** Component gracefully handles missing texts (404) and API failures
5. **Auto-redirect:** After successful save/delete, automatically returns to home page after 2 seconds
6. **UI Feedback:** Loading spinner, error messages, and success messages keep user informed

---

**Task 2 Complete Signal:** When done, ensure `route-output.json` exists at `repo2/src/app/route-output.json`
