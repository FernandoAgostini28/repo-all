# Task 3: Create Backend API Endpoints

## Objective
Create five essential REST API endpoints in the Express.js backend (repo1) for managing text data. These endpoints will provide the foundation for the frontend to communicate with the backend.

## Context
This is the third task in the multi-agent orchestration workflow. It runs in PARALLEL with Task 1 (Frontend Button Creation) and is INDEPENDENT of Task 2. Task 3 does not depend on any other tasks completing first.

## Detailed Instructions

### API Endpoints Specification

You will create 5 REST endpoints in the Express.js application (repo1):

**Base URL**: `/api/texts`

### Endpoint 1: GET /api/texts
**Purpose**: Retrieve all text items

**Request**:
- Method: GET
- URL: `/api/texts`
- Headers: `Content-Type: application/json`
- Body: None

**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-1",
      "title": "Example Text 1",
      "content": "Content here...",
      "createdAt": "2026-03-06T10:00:00Z",
      "updatedAt": "2026-03-06T10:00:00Z"
    }
  ],
  "message": "Texts retrieved successfully"
}
```

### Endpoint 2: POST /api/texts
**Purpose**: Create a new text item

**Request**:
- Method: POST
- URL: `/api/texts`
- Headers: `Content-Type: application/json`
- Body:
```json
{
  "title": "New Text",
  "content": "Text content goes here"
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "data": {
    "id": "uuid-new",
    "title": "New Text",
    "content": "Text content goes here",
    "createdAt": "2026-03-06T10:05:00Z",
    "updatedAt": "2026-03-06T10:05:00Z"
  },
  "message": "Text created successfully"
}
```

### Endpoint 3: GET /api/texts/:id
**Purpose**: Retrieve a specific text item by ID

**Request**:
- Method: GET
- URL: `/api/texts/{id}`
- Headers: `Content-Type: application/json`
- Body: None

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "id": "uuid-1",
    "title": "Example Text",
    "content": "Content here...",
    "createdAt": "2026-03-06T10:00:00Z",
    "updatedAt": "2026-03-06T10:00:00Z"
  },
  "message": "Text retrieved successfully"
}
```

**Error Response** (404 Not Found):
```json
{
  "success": false,
  "data": null,
  "message": "Text not found"
}
```

### Endpoint 4: PUT /api/texts/:id
**Purpose**: Update an existing text item

**Request**:
- Method: PUT
- URL: `/api/texts/{id}`
- Headers: `Content-Type: application/json`
- Body:
```json
{
  "title": "Updated Title",
  "content": "Updated content"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "id": "uuid-1",
    "title": "Updated Title",
    "content": "Updated content",
    "createdAt": "2026-03-06T10:00:00Z",
    "updatedAt": "2026-03-06T10:15:00Z"
  },
  "message": "Text updated successfully"
}
```

### Endpoint 5: DELETE /api/texts/:id
**Purpose**: Delete a text item

**Request**:
- Method: DELETE
- URL: `/api/texts/{id}`
- Headers: `Content-Type: application/json`
- Body: None

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "id": "uuid-1"
  },
  "message": "Text deleted successfully"
}
```

## Implementation Details

### Directory Structure
```
repo1/src/
├── api/
│   ├── routes/
│   │   └── texts.routes.js
│   ├── controllers/
│   │   └── texts.controller.js
│   ├── models/
│   │   └── text.model.js
│   └── middleware/
│       └── errorHandler.js
├── index.js (update existing)
└── package.json (should already exist)
```

### texts.model.js (In-Memory Data Store)
```javascript
// In-memory storage for demo purposes
let texts = [
  {
    id: 'demo-1',
    title: 'Welcome Text',
    content: 'This is a welcome message',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const TextModel = {
  findAll: () => [...texts],
  
  findById: (id) => texts.find(t => t.id === id),
  
  create: (titleData) => {
    const newText = {
      id: `text-${Date.now()}`,
      title: titleData.title,
      content: titleData.content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    texts.push(newText);
    return newText;
  },
  
  update: (id, updateData) => {
    const text = texts.find(t => t.id === id);
    if (text) {
      text.title = updateData.title || text.title;
      text.content = updateData.content || text.content;
      text.updatedAt = new Date().toISOString();
    }
    return text;
  },
  
  delete: (id) => {
    const index = texts.findIndex(t => t.id === id);
    if (index !== -1) {
      const deleted = texts.splice(index, 1);
      return deleted[0];
    }
    return null;
  }
};

module.exports = TextModel;
```

### texts.controller.js
```javascript
const TextModel = require('../models/text.model');

const TextController = {
  getAll: (req, res) => {
    try {
      const texts = TextModel.findAll();
      res.json({
        success: true,
        data: texts,
        message: 'Texts retrieved successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        data: null,
        message: error.message
      });
    }
  },
  
  getById: (req, res) => {
    try {
      const { id } = req.params;
      const text = TextModel.findById(id);
      
      if (!text) {
        return res.status(404).json({
          success: false,
          data: null,
          message: 'Text not found'
        });
      }
      
      res.json({
        success: true,
        data: text,
        message: 'Text retrieved successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        data: null,
        message: error.message
      });
    }
  },
  
  create: (req, res) => {
    try {
      const { title, content } = req.body;
      
      if (!title || !content) {
        return res.status(400).json({
          success: false,
          data: null,
          message: 'Title and content are required'
        });
      }
      
      const newText = TextModel.create({ title, content });
      res.status(201).json({
        success: true,
        data: newText,
        message: 'Text created successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        data: null,
        message: error.message
      });
    }
  },
  
  update: (req, res) => {
    try {
      const { id } = req.params;
      const { title, content } = req.body;
      
      const text = TextModel.findById(id);
      if (!text) {
        return res.status(404).json({
          success: false,
          data: null,
          message: 'Text not found'
        });
      }
      
      const updated = TextModel.update(id, { title, content });
      res.json({
        success: true,
        data: updated,
        message: 'Text updated successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        data: null,
        message: error.message
      });
    }
  },
  
  delete: (req, res) => {
    try {
      const { id } = req.params;
      const text = TextModel.findById(id);
      
      if (!text) {
        return res.status(404).json({
          success: false,
          data: null,
          message: 'Text not found'
        });
      }
      
      TextModel.delete(id);
      res.json({
        success: true,
        data: { id },
        message: 'Text deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        data: null,
        message: error.message
      });
    }
  }
};

module.exports = TextController;
```

### texts.routes.js
```javascript
const express = require('express');
const router = express.Router();
const TextController = require('../controllers/texts.controller');

// GET all texts
router.get('/', TextController.getAll);

// POST create new text
router.post('/', TextController.create);

// GET specific text by ID
router.get('/:id', TextController.getById);

// PUT update text
router.put('/:id', TextController.update);

// DELETE text
router.delete('/:id', TextController.delete);

module.exports = router;
```

### index.js (Main Application)
Update your existing `repo1/src/index.js` to include:

```javascript
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS headers
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  next();
});

// Routes
const textsRoutes = require('./api/routes/texts.routes');
app.use('/api/texts', textsRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Backend is running',
    endpoints: [
      'GET /api/texts',
      'POST /api/texts',
      'GET /api/texts/:id',
      'PUT /api/texts/:id',
      'DELETE /api/texts/:id'
    ]
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`[Backend] Server running on http://localhost:${PORT}`);
  console.log(`[Backend] Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
```

### Testing the Endpoints

Test with curl (or Postman):

```bash
# Test health endpoint
curl http://localhost:3000/health

# Get all texts
curl http://localhost:3000/api/texts

# Create a new text
curl -X POST http://localhost:3000/api/texts \
  -H "Content-Type: application/json" \
  -d '{"title":"My Text","content":"My content"}'

# Get specific text (replace uuid with actual id)
curl http://localhost:3000/api/texts/text-1234567890

# Update text
curl -X PUT http://localhost:3000/api/texts/text-1234567890 \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated","content":"New content"}'

# Delete text
curl -X DELETE http://localhost:3000/api/texts/text-1234567890
```

## Completion Signal

**CRITICAL**: When this task is complete, you MUST create a file called `api-endpoints.json` in the following location:

**File Path**: `repo1/api-endpoints.json`

**File Content** (exact format required):
```json
{
  "taskId": "task-3-api",
  "status": "completed",
  "timestamp": "2026-03-06T00:00:00Z",
  "framework": "Express.js",
  "baseUrl": "/api/texts",
  "endpoints": [
    {
      "method": "GET",
      "path": "/api/texts",
      "description": "Retrieve all text items"
    },
    {
      "method": "POST",
      "path": "/api/texts",
      "description": "Create a new text item"
    },
    {
      "method": "GET",
      "path": "/api/texts/:id",
      "description": "Retrieve a specific text item"
    },
    {
      "method": "PUT",
      "path": "/api/texts/:id",
      "description": "Update a specific text item"
    },
    {
      "method": "DELETE",
      "path": "/api/texts/:id",
      "description": "Delete a specific text item"
    }
  ],
  "totalEndpoints": 5,
  "serverPort": 3000,
  "readyForIntegration": true
}
```

**IMPORTANT**: This file signals to the orchestrator that Task 3 is complete. Do NOT skip this step.

## Success Criteria

✅ All 5 endpoints created and functional  
✅ Endpoints return correct JSON responses  
✅ Error handling in place for 404/400 cases  
✅ CORS headers configured  
✅ Health check endpoint working  
✅ Server starts without errors on port 3000  
✅ `api-endpoints.json` is created with correct format  
✅ All endpoints tested and verified  

## Documentation

- Base URL: `http://localhost:3000`
- All endpoints require `Content-Type: application/json`
- All responses follow consistent success/error format
- IDs are auto-generated as `text-{timestamp}`

## Notes
- This task runs in PARALLEL with Task 1
- This task is INDEPENDENT and does not depend on other tasks
- Use in-memory storage for demo purposes
- All logic is synchronous for simplicity
- CORS is pre-configured to allow frontend requests
- Follow Express.js best practices for route organization

## Testing the Complete Flow

After completion, test the full flow:
1. Start server: `node src/index.js`
2. Create a text with POST
3. Retrieve it with GET
4. Update it with PUT
5. Delete it with DELETE
6. Verify `api-endpoints.json` exists and is valid
