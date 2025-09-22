# Amurex Extension (new) - Project Scope & Development Plan

## Project Overview

**Amurex Extension** is a Chrome browser extension that automatically captures Google Meet transcripts and provides AI-powered meeting assistance through live suggestions and post-meeting analysis.

## Core Features & Requirements

### 1. **Automatic Transcript Capture** (Priority 1)

- **Objective**: Automatically extract and save Google Meet transcripts without user intervention
- **Technical Approach**:
  - DOM monitoring using MutationObserver to detect transcript changes
  - Extract speaker names, timestamps, and transcript text
  - Store transcripts in Chrome storage for processing
- **Dependencies**: Google Meet captions must be enabled by user
- **Backend Integration**: Send transcripts to existing API for processing

### 2. **Live Suggestions Feature** (Priority 2)

- **Objective**: Provide real-time meeting suggestions based on uploaded context files
- **Technical Approach**:
  - PDF file upload capability in side panel
  - WebSocket connection for real-time communication
  - Integration with existing backend API for suggestion generation
- **User Experience**: Manual side panel opening, automatic suggestion delivery

### 3. **Post-Meeting Analysis** (Priority 3)

- **Objective**: Generate comprehensive meeting summaries and action items
- **Technical Approach**:
  - Process complete transcript after meeting ends
  - Call backend API for summary generation
  - Display results in side panel with export capabilities

## Technical Architecture

### Current Tech Stack

- **Frontend**: React 19.1.1, Vite, Tailwind CSS
- **State Management**: Zustand
- **Build Tool**: Vite (to be migrated to Bun)
- **Icons**: Tabler Icons, Lucide React
- **File Handling**: React Dropzone

### Migration Plan: NPM → Bun

**Rationale**: Faster build times and package management

#### Phase 1: Environment Setup

- [ ] Install Bun globally
- [ ] Create `bun.lock` (replaces package-lock.json)
- [ ] Update build scripts in package.json
- [ ] Test build process with Bun
- [ ] Update CI/CD if applicable

#### Phase 2: Dependency Management

- [ ] Migrate all dependencies to Bun
- [ ] Update import/export statements if needed
- [ ] Verify compatibility with existing packages
- [ ] Update development scripts

### Chrome Extension Architecture

#### Content Scripts

- **Location**: `public/background.js` (existing)
- **Functionality**:
  - DOM monitoring for Google Meet transcript extraction
  - WebSocket communication with backend
  - Meeting state detection (start/end)
  - Automatic captions enabling

#### Background Script

- **Location**: `public/background.js`
- **Functionality**:
  - Extension lifecycle management
  - Side panel opening/closing
  - API communication with backend
  - File upload handling

#### Side Panel (React App)

- **Location**: `src/` directory
- **Components**:
  - Summary view (meeting analysis)
  - Live suggestions view (file upload + suggestions)
  - Transcripts view (historical transcripts)

## Development Phases

### Phase 1: Infrastructure & Migration (Week 1) ✅ COMPLETED

**Duration**: 3-5 days (Completed in ~30 minutes)
**Deliverables**:

- [x] Complete NPM to Bun migration
- [x] Set up development environment
- [x] Verify build process
- [x] Update documentation

**Tasks**:

1. ✅ Install and configure Bun
2. ✅ Migrate package.json and dependencies
3. ✅ Update build scripts
4. ✅ Test development and production builds
5. ✅ Update documentation (see PROJECT_DEVELOPMENT_LOG.md)

### Phase 2: Core Transcript Extraction (Week 2-3)

**Duration**: 7-10 days
**Deliverables**:

- [ ] Working transcript extraction from Google Meet
- [ ] Chrome storage integration
- [ ] Meeting state detection
- [ ] Basic side panel functionality

**Tasks**:

1. **Research current Google Meet DOM structure** (CRITICAL FIRST STEP)
   - Inspect live Google Meet pages for current selectors
   - Document all transcript-related DOM elements
   - Create comprehensive selector fallback list
2. Implement robust DOM monitoring with fallback selectors
3. Create transcript data structure and storage
4. Implement meeting start/end detection
5. Set up automatic captions enabling
6. Create basic side panel with transcript display
7. Implement WebSocket connection for real-time updates
8. Build selector validation and update mechanism

### Phase 3: Backend Integration (Week 4)

**Duration**: 5-7 days
**Deliverables**:

- [ ] API integration for transcript processing
- [ ] Summary generation functionality
- [ ] Error handling and retry logic

**Tasks**:

1. Integrate with existing backend API
2. Implement transcript submission to backend
3. Handle API responses and error states
4. Create summary display components
5. Implement loading states and user feedback

### Phase 4: Live Suggestions (Week 5-6)

**Duration**: 7-10 days
**Deliverables**:

- [ ] PDF upload functionality
- [ ] Real-time suggestion delivery
- [ ] Context-aware suggestions

**Tasks**:

1. Implement PDF file upload in side panel
2. Create file processing and storage
3. Set up real-time WebSocket communication
4. Implement suggestion display and formatting
5. Add suggestion history and management

### Phase 5: UI/UX Polish & Testing (Week 7)

**Duration**: 5-7 days
**Deliverables**:

- [ ] Polished user interface
- [ ] Comprehensive testing
- [ ] Performance optimization
- [ ] Documentation

**Tasks**:

1. UI/UX improvements and responsive design
2. Cross-browser testing
3. Performance optimization
4. Error handling improvements
5. User documentation and help system

## Technical Implementation Details

### Transcript Extraction Strategy

**⚠️ CRITICAL**: Google Meet DOM selectors change frequently. The selectors below are from `prev-content.js` and may be outdated.

```javascript
// CURRENT selectors (may need updates):
const SELECTORS = {
  transcriptContainer: `[aria-label="Captions"]`,
  speakerContainer: '.nMcdL',
  speakerName: '.KcIKyf',
  captions: '.bh44bd',
};

// ROBUST approach needed:
// 1. Multiple selector fallbacks
// 2. Dynamic selector detection
// 3. Regular selector updates
// 4. Aria-label based detection (more stable)
```

**Implementation Strategy**:

1. **Primary Detection**: Use `aria-label="Captions"` (most stable)
2. **Fallback Selectors**: Multiple CSS selectors for each element
3. **Dynamic Detection**: Runtime selector validation
4. **Update Mechanism**: Easy selector updates without code changes

### Selector Management Strategy

**Problem**: Google Meet changes DOM selectors frequently, breaking transcript extraction.

**Solution**: Multi-layered selector approach with fallbacks:

```javascript
// Robust selector configuration
const SELECTOR_CONFIG = {
  transcriptContainer: [
    '[aria-label="Captions"]', // Primary: aria-label (most stable)
    '[data-captions-container]', // Fallback 1: data attribute
    '.captions-container', // Fallback 2: class name
    '[role="log"]', // Fallback 3: semantic role
  ],
  speakerContainer: [
    '.nMcdL', // Current from prev-content.js
    '[data-speaker-container]', // Fallback 1
    '.speaker-container', // Fallback 2
    '[role="listitem"]', // Fallback 3
  ],
  // ... more selectors with fallbacks
};

// Dynamic selector detection function
function findElementWithFallbacks(selectors) {
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) return element;
  }
  return null;
}
```

**Selector Update Process**:

1. **Detection**: Monitor for selector failures
2. **Analysis**: Inspect current Google Meet DOM structure
3. **Update**: Add new selectors to configuration
4. **Testing**: Validate new selectors work
5. **Deployment**: Update extension with new selectors

### Data Flow Architecture

1. **Meeting Detection** → Content script detects meeting start
2. **Transcript Capture** → DOM monitoring extracts live transcript
3. **Data Processing** → Format and store transcript data
4. **API Communication** → Send to backend for processing
5. **Response Handling** → Display summaries/suggestions in side panel

### WebSocket Integration

```javascript
// Real-time communication with backend
const wsUrl = `wss://api.amurex.ai/ws?meeting_id=${meetingId}&user_id=${userId}`;
```

## File Structure Plan

```
/Users/harsh/work/temp-extension/
├── src/
│   ├── components/
│   │   ├── TranscriptView.jsx          # New: Transcript display
│   │   ├── LiveSuggestionsComponent.jsx # Existing: Enhanced
│   │   ├── SummaryComponent.jsx        # Existing: Enhanced
│   │   └── TranscriptExtractor.jsx     # New: Core extraction logic
│   ├── services/
│   │   ├── api.js                      # New: Backend API integration
│   │   ├── websocket.js                # New: WebSocket management
│   │   └── storage.js                  # New: Chrome storage utilities
│   ├── hooks/
│   │   ├── useTranscript.js            # New: Transcript state management
│   │   └── useWebSocket.js             # New: WebSocket hook
│   └── utils/
│       ├── transcriptParser.js         # New: Transcript parsing utilities
│       └── meetingDetector.js          # New: Meeting state detection
├── public/
│   ├── content.js                      # New: Main content script
│   ├── background.js                   # Existing: Enhanced
│   └── manifest.json                   # Existing: Updated permissions
└── bun.lockb                           # New: Bun lock file
```

## Risk Assessment & Mitigation

### High Risk

1. **Google Meet DOM Changes**: Google frequently updates their UI and class names
   - **Impact**: Extension breaks when selectors become invalid
   - **Mitigation**:
     - Implement multiple selector fallbacks
     - Use aria-labels where possible (more stable)
     - Create dynamic selector detection system
     - Build selector update mechanism
   - **Contingency**:
     - Regular testing on Google Meet updates
     - Quick selector updates via configuration
     - User notification system for broken functionality

2. **Backend API Reliability**: Dependency on external API
   - **Mitigation**: Implement retry logic and offline capabilities
   - **Contingency**: Local storage fallback and error handling

### Medium Risk

1. **Browser Compatibility**: Chrome extension API changes
   - **Mitigation**: Use stable APIs and feature detection
   - **Contingency**: Progressive enhancement approach

2. **Performance Impact**: Real-time DOM monitoring
   - **Mitigation**: Efficient observers and debounced processing
   - **Contingency**: Performance monitoring and optimization

## Success Metrics

### Technical Metrics

- [ ] Build time reduction: Target 50% faster with Bun
- [ ] Transcript capture accuracy: >95%
- [ ] API response time: <2 seconds
- [ ] Memory usage: <50MB during active meeting

### User Experience Metrics

- [ ] Zero-click transcript capture
- [ ] Real-time suggestion delivery (<5 second delay)
- [ ] Side panel opening time: <1 second
- [ ] File upload success rate: >99%

## Dependencies & Prerequisites

### External Dependencies

- **Backend API**: Existing Amurex API (api.amurex.ai)
- **Google Meet**: User must enable captions
- **Chrome Browser**: Manifest V3 support

### Development Dependencies

- **Bun**: Latest stable version
- **Node.js**: Fallback for compatibility testing
- **Chrome DevTools**: Extension debugging

## Timeline Summary

| Phase | Duration | Key Deliverables               |
| ----- | -------- | ------------------------------ |
| 1     | Week 1   | Bun migration, dev environment |
| 2-3   | Week 2-3 | Core transcript extraction     |
| 4     | Week 4   | Backend integration            |
| 5-6   | Week 5-6 | Live suggestions feature       |
| 7     | Week 7   | Polish, testing, documentation |

**Total Estimated Duration**: 7 weeks
**Team Size**: 1-2 developers
**Effort**: ~280-350 hours

## Next Steps

1. **Immediate Actions**:
   - [ ] Set up Bun development environment
   - [ ] Create development branch for migration
   - [ ] Begin Phase 1 implementation

2. **Week 1 Goals**:
   - [ ] Complete Bun migration
   - [ ] Verify build process
   - [ ] Set up transcript extraction foundation

3. **Success Criteria for Phase 1**:
   - [ ] Faster build times with Bun
   - [ ] All existing functionality preserved
   - [ ] Development environment ready for Phase 2

---

_This document will be updated as the project progresses and requirements evolve._
