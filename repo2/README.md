# Repo2 - Angular Application

This is a simple Angular application scaffold generated as part of the workspace setup.

## Project Structure

```
repo2/
├── src/
│   ├── app/
│   │   ├── app.component.ts          # Root component
│   │   ├── app.component.html        # Root template
│   │   ├── app.component.scss        # Root component styles
│   │   ├── app.module.ts             # Main module
│   │   ├── services/
│   │   │   └── data.service.ts       # Shared data service
│   │   └── components/               # App components
│   ├── assets/                       # Static assets
│   ├── styles/                       # Global styles
│   ├── index.html                    # Main HTML file
│   ├── main.ts                       # Bootstrap file
│   └── environment*.ts               # Environment configuration
├── angular.json                      # Angular configuration
├── tsconfig.json                     # TypeScript configuration
└── package.json                      # Dependencies
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   ng serve
   ```

3. Open browser at `http://localhost:4200/`

## Development Commands

- `ng serve` - Start dev server
- `ng build` - Build for production
- `ng test` - Run tests
- `ng lint` - Lint the code

## Notes

- Uses Angular 17+ with standalone components support
- TypeScript strict mode enabled
- SCSS for styling
- RxJS for reactive programming
