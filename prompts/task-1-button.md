# Task 1: Create Frontend Button Component

## Objective
Create a new reusable button component in the Angular frontend (repo2) that will be used throughout the application. This component should be flexible, accessible, and follow Angular best practices.

## Context
This is the first task in the multi-agent orchestration workflow. It runs in parallel with Task 3 (Backend API creation). Task 2 (Edit Route) depends on the successful completion of this task - it will wait for `route-config.json` to be created as a signal that this task is complete.

## Detailed Instructions

### Component Specification

Create a new Angular component called `NewTextComponent` with the following requirements:

**File Structure to Create:**
```
repo2/src/app/components/
├── new-text-button/
│   ├── new-text-button.component.ts
│   ├── new-text-button.component.html
│   ├── new-text-button.component.scss
│   └── new-text-button.component.spec.ts
```

### Implementation Details

**new-text-button.component.ts:**
```typescript
import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';

@Component({
  selector: 'app-new-text-button',
  templateUrl: './new-text-button.component.html',
  styleUrls: ['./new-text-button.component.scss']
})
export class NewTextButtonComponent implements OnInit {
  @Input() buttonLabel: string = 'Add New Text';
  @Input() buttonColor: string = 'primary'; // primary, accent, warn
  @Input() disabled: boolean = false;
  @Input() size: string = 'medium'; // small, medium, large
  
  @Output() buttonClicked = new EventEmitter<void>();
  
  constructor() { }
  
  ngOnInit(): void {
    this.validateInputs();
  }
  
  onButtonClick(): void {
    if (!this.disabled) {
      this.buttonClicked.emit();
      console.log(`[NewTextButton] Button clicked with label: ${this.buttonLabel}`);
    }
  }
  
  private validateInputs(): void {
    if (!this.buttonLabel) {
      this.buttonLabel = 'Add New Text';
    }
    if (!['small', 'medium', 'large'].includes(this.size)) {
      this.size = 'medium';
    }
    if (!['primary', 'accent', 'warn'].includes(this.buttonColor)) {
      this.buttonColor = 'primary';
    }
  }
}
```

**new-text-button.component.html:**
```html
<button 
  [class.btn-small]="size === 'small'"
  [class.btn-medium]="size === 'medium'"
  [class.btn-large]="size === 'large'"
  [class.btn-primary]="buttonColor === 'primary'"
  [class.btn-accent]="buttonColor === 'accent'"
  [class.btn-warn]="buttonColor === 'warn'"
  [disabled]="disabled"
  (click)="onButtonClick()"
  class="new-text-button"
  type="button"
  aria-label="{{buttonLabel}}"
>
  {{ buttonLabel }}
</button>
```

**new-text-button.component.scss:**
```scss
.new-text-button {
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  font-family: inherit;
  
  &:focus {
    outline: 2px solid #2196F3;
    outline-offset: 2px;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

// Size variants
.btn-small {
  padding: 4px 8px;
  font-size: 12px;
}

.btn-medium {
  padding: 8px 16px;
  font-size: 14px;
}

.btn-large {
  padding: 12px 24px;
  font-size: 16px;
}

// Color variants
.btn-primary {
  background-color: #2196F3;
  color: white;
  
  &:hover:not(:disabled) {
    background-color: #1976D2;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
}

.btn-accent {
  background-color: #FF4081;
  color: white;
  
  &:hover:not(:disabled) {
    background-color: #F50057;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
}

.btn-warn {
  background-color: #FF9800;
  color: white;
  
  &:hover:not(:disabled) {
    background-color: #F57C00;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
}
```

### Integration Steps

1. Create the component directory and files as specified above
2. Add the component to `app.module.ts` declarations
3. Verify the component compiles without errors with `ng build`
4. Test that the component renders correctly by creating a test instance in a container component

### Testing Verification

Create a simple test in the hello component to verify this works:

In `repo2/src/app/hello/hello.component.html`, add:
```html
<app-new-text-button 
  [buttonLabel]="'Create New Item'"
  [buttonColor]="'primary'"
  [size]="'medium'"
  (buttonClicked)="onNewTextCreated()">
</app-new-text-button>
```

In `repo2/src/app/hello/hello.component.ts`, add:
```typescript
onNewTextCreated(): void {
  console.log('New text button was clicked!');
  // This demonstrates the component integration
}
```

## Completion Signal

**CRITICAL**: When this task is complete, you MUST create a file called `route-config.json` in the following location:

**File Path**: `repo2/src/route-config.json`

**File Content** (exact format required):
```json
{
  "taskId": "task-1-button",
  "status": "completed",
  "timestamp": "2026-03-06T00:00:00Z",
  "componentName": "NewTextButtonComponent",
  "componentPath": "src/app/components/new-text-button",
  "filesCreated": [
    "new-text-button.component.ts",
    "new-text-button.component.html",
    "new-text-button.component.scss",
    "new-text-button.component.spec.ts"
  ],
  "description": "Reusable button component for text operations",
  "readyForDependents": true
}
```

**IMPORTANT**: This file signals to the orchestrator that Task 1 is complete and Task 2 can begin. Do NOT skip this step.

## Success Criteria

✅ Component compiles without errors  
✅ Component accepts all specified inputs  
✅ Component emits click events correctly  
✅ Component styling applies correctly  
✅ Component is accessible (aria labels, keyboard navigation)  
✅ `route-config.json` is created with correct format  
✅ Task 2 orchestrator can find and read `route-config.json`  

## Dependencies
- Angular 15+ (already in repo2)
- TypeScript 4.8+
- SCSS support (already configured in repo2)

## Notes
- This task runs in PARALLEL with Task 3
- This task is a PREREQUISITE for Task 2
- Focus on code quality and reusability
- Ensure component follows Angular style guide
- Component should be in app/components/new-text-button directory
