# Amurex Extension - Final Sprint Implementation Plan

## Overview

This document provides a detailed, step-by-step implementation plan for completing the Amurex Extension. The plan follows clean code practices with files limited to 100 lines, uses @store/ for client-side logic, and lib/ for helper functions. Any developer can follow this plan to implement the remaining features.

## Implementation Guidelines

### Code Organization Rules

1. **Use @store/ for client-side logic** - All state management goes in store files
2. **Use lib/ for helper functions** - All utility functions go in lib files
3. **Keep files under 100 lines** - Split large files into smaller, focused modules
4. **Follow clean code practices** - Single responsibility, clear naming, proper error handling
5. **Create as many files as necessary** - Better to have many small files than few large ones

### File Naming Conventions

- **Stores**: `*Store.js` (e.g., `suggestionStore.js`)
- **Services**: `*-service.js` or `*-connection.js` (e.g., `websocket-connection.js`)
- **Components**: `PascalCase.jsx` (e.g., `SuggestionCard.jsx`)
- **Tests**: `*.test.js` or `*.test.jsx`

## Current Status Analysis

### ✅ COMPLETED FEATURES (Phases 1-4)

1. **Infrastructure & Migration** ✅
   - Bun package manager migration
   - Development environment setup
   - Build process optimization

2. **Transcript Extraction** ✅
   - Google Meet DOM monitoring
   - Real-time transcript capture
   - Speaker identification and buffering
   - Chrome storage integration
   - Robust selector fallback system

3. **Authentication System** ✅
   - Cookie-based session management
   - Real-time auth state monitoring
   - User data extraction and storage
   - AuthGuard component integration

4. **Summary Generation** ✅
   - AI-powered meeting summaries
   - Action items extraction
   - Inline editing capabilities
   - Copy/download/email functionality
   - API integration with backend

### 🔄 MISSING FEATURES (To be implemented in Final Sprint)

## Phase 5: Live Suggestions Feature Implementation

### 5.1 WebSocket Connection Management

**Priority**: HIGH
**Estimated Duration**: 1 day

#### Step 1: Create WebSocket Connection Service

**File**: `src/lib/websocket-connection.js` (Max 100 lines)

```javascript
// Purpose: Handle WebSocket connection lifecycle
// Features:
// - Connection establishment
// - Reconnection logic (5-second intervals)
// - Connection state management
// - Error handling
```

**Implementation Steps**:

1. Create WebSocket connection class
2. Implement connection retry logic (5-second intervals)
3. Add connection state tracking
4. Handle connection errors gracefully

**Code Structure**:

```javascript
class WebSocketConnection {
  constructor(url) {
    /* connection setup */
  }
  connect() {
    /* establish connection */
  }
  reconnect() {
    /* retry logic */
  }
  disconnect() {
    /* cleanup */
  }
  sendMessage(message) {
    /* send data */
  }
  onMessage(callback) {
    /* message handler */
  }
  onError(callback) {
    /* error handler */
  }
}
```

#### Step 2: Create WebSocket Message Handler

**File**: `src/lib/websocket-messages.js` (Max 100 lines)

```javascript
// Purpose: Handle WebSocket message processing
// Features:
// - Message parsing and validation
// - Event dispatching
// - Message queuing for offline scenarios
```

**Implementation Steps**:

1. Create message parser for different message types
2. Implement event dispatching system
3. Add message validation
4. Create offline message queue

**Message Types to Handle**:

- `check_suggestion` - Request for suggestions
- `suggestion_response` - Received suggestions
- `exceeded_response` - Rate limit exceeded
- `transcript_update` - Transcript updates

#### Step 3: Create Suggestion Store

**File**: `src/store/suggestionStore.js` (Max 100 lines)

```javascript
// Purpose: Manage suggestion state using Zustand
// Features:
// - Active suggestions state
// - Suggestion history
// - WebSocket connection status
// - File upload status
```

**Implementation Steps**:

1. Create Zustand store with suggestion state
2. Add actions for suggestion management
3. Integrate with Chrome storage persistence
4. Add error state management

**Store Structure**:

```javascript
const useSuggestionStore = create((set, get) => ({
  // State
  suggestions: [],
  history: [],
  isConnected: false,
  isLoading: false,
  error: null,

  // Actions
  addSuggestion: (suggestion) => {
    /* add new suggestion */
  },
  clearSuggestions: () => {
    /* clear all suggestions */
  },
  setConnectionStatus: (status) => {
    /* update connection */
  },
  setError: (error) => {
    /* handle errors */
  },
}));
```

### 5.2 File Upload System

**Priority**: HIGH
**Estimated Duration**: 1 day

#### Step 1: Create File Validation Service

**File**: `src/lib/file-validation.js` (Max 100 lines)

```javascript
// Purpose: Validate uploaded files
// Features:
// - PDF file validation
// - File size checking (no limit for now)
// - File type verification
// - Error message generation
```

**Implementation Steps**:

1. Create PDF file validation logic
2. Add file type checking
3. Implement validation error messages
4. Create validation result object

**Validation Rules**:

- File type: PDF only
- File size: No limit (as per requirements)
- File structure: Valid PDF format

#### Step 2: Create File Upload Service

**File**: `src/lib/file-upload.js` (Max 100 lines)

```javascript
// Purpose: Handle file upload to backend
// Features:
// - File upload with progress tracking
// - Error handling and retry logic
// - Upload status management
```

**Implementation Steps**:

1. Create upload function with progress tracking
2. Add retry logic for failed uploads
3. Implement upload status management
4. Add error handling

**API Integration**:

- Endpoint: `POST /upload_context_file`
- Content-Type: `multipart/form-data`
- Progress tracking via XMLHttpRequest

#### Step 3: Create Upload Store

**File**: `src/store/uploadStore.js` (Max 100 lines)

```javascript
// Purpose: Manage file upload state
// Features:
// - Upload progress tracking
// - File list management
// - Upload status states
// - Error handling
```

**Implementation Steps**:

1. Create Zustand store for upload state
2. Add file list management
3. Implement progress tracking
4. Add error state management

**Store Structure**:

```javascript
const useUploadStore = create((set, get) => ({
  // State
  files: [],
  uploadProgress: {},
  isUploading: false,
  error: null,

  // Actions
  addFile: (file) => {
    /* add file to list */
  },
  removeFile: (fileId) => {
    /* remove file */
  },
  updateProgress: (fileId, progress) => {
    /* update progress */
  },
  setUploading: (status) => {
    /* set upload status */
  },
}));
```

### 5.3 Suggestion Display Components

**Priority**: HIGH
**Estimated Duration**: 1 day

#### Step 1: Create Suggestion Card Component

**File**: `src/components/suggestions/SuggestionCard.jsx` (Max 100 lines)

```javascript
// Purpose: Display individual suggestion
// Features:
// - Suggestion content display
// - Copy to clipboard functionality
// - Timestamp display
// - Action buttons
```

**Implementation Steps**:

1. Create suggestion card UI
2. Add copy to clipboard functionality
3. Implement timestamp display
4. Add action buttons (copy, share)

**Component Props**:

```javascript
interface SuggestionCardProps {
  suggestion: {
    id: string;
    content: string;
    timestamp: string;
    type: 'question' | 'answer';
  };
  onCopy: (content: string) => void;
  onShare: (suggestion: Suggestion) => void;
}
```

#### Step 2: Create Suggestion History Component

**File**: `src/components/suggestions/SuggestionHistory.jsx` (Max 100 lines)

```javascript
// Purpose: Display suggestion history
// Features:
// - Historical suggestions list
// - Search and filter functionality
// - Pagination
// - Clear history option
```

**Implementation Steps**:

1. Create suggestion history list
2. Add search and filter functionality
3. Implement pagination
4. Add clear history functionality

#### Step 3: Create Suggestion Actions Component

**File**: `src/components/suggestions/SuggestionActions.jsx` (Max 100 lines)

```javascript
// Purpose: Handle suggestion actions
// Features:
// - Copy to clipboard
// - Share functionality
// - Rate suggestion
// - Delete suggestion
```

**Implementation Steps**:

1. Create action buttons
2. Implement copy functionality
3. Add share functionality
4. Create rating system

### 5.4 Enhanced Live Suggestions Component

**Priority**: HIGH
**Estimated Duration**: 1 day

#### Step 1: Update LiveSuggestionsComponent

**File**: `src/components/LiveSuggestionsComponent.jsx` (Max 100 lines)

```javascript
// Purpose: Main live suggestions interface
// Features:
// - Real-time suggestion display
// - File upload integration
// - Connection status indicators
// - Error handling
```

**Implementation Steps**:

1. Integrate WebSocket connection
2. Add real-time suggestion display
3. Implement file upload integration
4. Add connection status indicators

**Component Structure**:

```javascript
export const LiveSuggestionsComponent = () => {
  const { suggestions, isConnected } = useSuggestionStore();
  const { files, isUploading } = useUploadStore();

  return (
    <div>
      <ConnectionStatus isConnected={isConnected} />
      <FileUploadSection />
      <SuggestionsList suggestions={suggestions} />
    </div>
  );
};
```

## Phase 6: Analytics & Tracking Implementation

### 6.1 Analytics Service

**Priority**: MEDIUM
**Estimated Duration**: 1 day

#### Step 1: Create Analytics Service

**File**: `src/lib/analytics.js` (Max 100 lines)

```javascript
// Purpose: Handle analytics tracking (same as previous extension)
// Features:
// - Event tracking
// - User action logging
// - Performance metrics
// - Error reporting
```

**Implementation Steps**:

1. Create analytics service with same events as previous extension
2. Add event tracking functions
3. Implement performance metrics
4. Add error reporting

**Events to Track** (Same as Previous Extension):

- `open_sidepanel` - Side panel opened
- `close_sidebar` - Side panel closed
- `copy_to_clipboard` - Content copied
- `download_transcript` - Transcript downloaded
- `send_emails` - Emails sent
- `view_previous_transcripts` - Previous transcripts viewed
- `share_to_apps` - Content shared

#### Step 2: Create Analytics Store

**File**: `src/store/analyticsStore.js` (Max 100 lines)

```javascript
// Purpose: Manage analytics state
// Features:
// - Analytics configuration
// - Event queuing
// - User consent management
// - Analytics status
```

**Implementation Steps**:

1. Create analytics state management
2. Add event queuing for offline scenarios
3. Implement user consent management
4. Add analytics status tracking

## Phase 7: Notification System Implementation

### 7.1 Notification Service

**Priority**: MEDIUM
**Estimated Duration**: 1 day

#### Step 1: Create Notification Service

**File**: `src/lib/notifications.js` (Max 100 lines)

```javascript
// Purpose: Handle notification system
// Features:
// - Toast notifications
// - Chrome notifications
// - Notification queuing
// - Notification preferences
```

**Implementation Steps**:

1. Create notification service
2. Implement toast notifications
3. Add Chrome notification integration
4. Create notification queuing system

**Notification Types**:

- `success` - Success messages
- `error` - Error messages
- `warning` - Warning messages
- `info` - Information messages

#### Step 2: Create Notification Store

**File**: `src/store/notificationStore.js` (Max 100 lines)

```javascript
// Purpose: Manage notification state
// Features:
// - Notification queue
// - Notification preferences
// - Notification history
// - Dismissal management
```

**Implementation Steps**:

1. Create notification state management
2. Add notification queue
3. Implement notification preferences
4. Add notification history

## Phase 8: Testing Implementation

### 8.1 Unit Testing

**Priority**: HIGH
**Estimated Duration**: 1 day

#### Step 1: Create Store Tests

**Files**: `src/store/__tests__/`

- `suggestionStore.test.js`
- `uploadStore.test.js`
- `analyticsStore.test.js`
- `notificationStore.test.js`

**Implementation Steps**:

1. Create unit tests for all stores
2. Test state management functions
3. Test error handling
4. Test persistence functionality

**Test Structure**:

```javascript
describe('SuggestionStore', () => {
  it('should add suggestion correctly', () => {
    // Test suggestion addition
  });

  it('should handle errors gracefully', () => {
    // Test error handling
  });

  it('should persist data to Chrome storage', () => {
    // Test persistence
  });
});
```

#### Step 2: Create Service Tests

**Files**: `src/lib/__tests__/`

- `websocket-connection.test.js`
- `file-upload.test.js`
- `analytics.test.js`
- `notifications.test.js`

**Implementation Steps**:

1. Create unit tests for all services
2. Test API integrations
3. Test error handling
4. Test retry logic

#### Step 3: Create Component Tests

**Files**: `src/components/__tests__/`

- `SuggestionCard.test.jsx`
- `SuggestionHistory.test.jsx`
- `SuggestionActions.test.jsx`

**Implementation Steps**:

1. Create component tests
2. Test user interactions
3. Test state updates
4. Test error states

### 8.2 Integration Testing

**Priority**: HIGH
**Estimated Duration**: 1 day

#### Step 1: Create Integration Tests

**File**: `src/__tests__/integration/`

- `websocket-integration.test.js`
- `file-upload-integration.test.js`
- `suggestion-flow.test.js`

**Implementation Steps**:

1. Create integration tests for WebSocket
2. Test file upload flow
3. Test complete suggestion flow
4. Test error scenarios

## Phase 9: Error Handling & Recovery

### 9.1 Error Boundary Implementation

**Priority**: HIGH
**Estimated Duration**: 1 day

#### Step 1: Create Error Boundaries

**Files**:

- `src/components/ErrorBoundary.jsx` (existing, enhance)
- `src/lib/error-handler.js` (Max 100 lines)

**Implementation Steps**:

1. Enhance existing error boundary
2. Create error handler service
3. Add error reporting
4. Implement error recovery

#### Step 2: Create Error Store

**File**: `src/store/errorStore.js` (Max 100 lines)

**Implementation Steps**:

1. Create error state management
2. Add error logging
3. Implement error recovery
4. Add error reporting

## Implementation Timeline

### Day 1: WebSocket Foundation

- Create `websocket-connection.js`
- Create `websocket-messages.js`
- Create `suggestionStore.js`
- Test WebSocket connection

### Day 2: File Upload System

- Create `file-validation.js`
- Create `file-upload.js`
- Create `uploadStore.js`
- Test file upload functionality

### Day 3: Suggestion Components

- Create `SuggestionCard.jsx`
- Create `SuggestionHistory.jsx`
- Create `SuggestionActions.jsx`
- Update `LiveSuggestionsComponent.jsx`

### Day 4: Analytics & Notifications

- Create `analytics.js`
- Create `analyticsStore.js`
- Create `notifications.js`
- Create `notificationStore.js`

### Day 5: Testing & Error Handling

- Create all unit tests
- Create integration tests
- Enhance error handling
- Create `errorStore.js`

## File Structure After Implementation

```
src/
├── lib/
│   ├── websocket-connection.js      # WebSocket connection management
│   ├── websocket-messages.js        # Message handling
│   ├── file-validation.js           # File validation
│   ├── file-upload.js               # File upload service
│   ├── analytics.js                 # Analytics tracking
│   ├── notifications.js             # Notification service
│   └── error-handler.js             # Error handling
├── store/
│   ├── suggestionStore.js           # Suggestion state
│   ├── uploadStore.js               # Upload state
│   ├── analyticsStore.js            # Analytics state
│   ├── notificationStore.js         # Notification state
│   └── errorStore.js                # Error state
├── components/
│   ├── suggestions/
│   │   ├── SuggestionCard.jsx       # Individual suggestion
│   │   ├── SuggestionHistory.jsx    # Suggestion history
│   │   └── SuggestionActions.jsx    # Suggestion actions
│   └── LiveSuggestionsComponent.jsx # Main component (updated)
└── __tests__/
    ├── store/
    │   ├── suggestionStore.test.js
    │   ├── uploadStore.test.js
    │   ├── analyticsStore.test.js
    │   ├── notificationStore.test.js
    │   └── errorStore.test.js
    ├── lib/
    │   ├── websocket-connection.test.js
    │   ├── file-upload.test.js
    │   ├── analytics.test.js
    │   └── notifications.test.js
    ├── components/
    │   ├── SuggestionCard.test.jsx
    │   ├── SuggestionHistory.test.jsx
    │   └── SuggestionActions.test.jsx
    └── integration/
        ├── websocket-integration.test.js
        ├── file-upload-integration.test.js
        └── suggestion-flow.test.js
```

## Success Criteria

### Functional Requirements

- ✅ WebSocket connection established and maintained
- ✅ Real-time suggestion delivery (< 5 second delay)
- ✅ File upload with progress tracking
- ✅ Analytics tracking (same as previous extension)
- ✅ Notification system working
- ✅ Comprehensive error handling

### Technical Requirements

- ✅ All files under 100 lines
- ✅ Clean code practices followed
- ✅ Comprehensive test coverage (>80%)
- ✅ Proper error boundaries
- ✅ Performance optimization

### User Experience Requirements

- ✅ Intuitive file upload interface
- ✅ Real-time suggestion display
- ✅ Responsive notification system
- ✅ Seamless error recovery
- ✅ Consistent UI/UX across features

## Dependencies

### External Dependencies

- Backend API availability
- WebSocket server stability
- File upload service
- Analytics tracking service

### Internal Dependencies

- Existing authentication system
- Transcript extraction system
- Summary generation system
- Chrome extension APIs

## Notes

1. **No new features** - Only implement existing functionality from previous extension
2. **No file size limits** - As per requirements
3. **Same analytics** - Use exact same events as previous extension
4. **Automated testing** - Comprehensive test suite required
5. **Clean code** - Follow all guidelines strictly

This plan is designed to be followed by any developer level, with clear steps and file structures for each implementation phase.
