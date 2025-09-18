# Amurex Extension - Authentication Implementation Plan

**Project**: Amurex Extension - Chrome Browser Extension  
**Phase**: Authentication System Implementation  
**Date**: Current Session  
**Status**: Planning Phase

---

## Overview

This document outlines the comprehensive plan for implementing authentication in the Amurex Extension. The implementation will maintain compatibility with the previous extension while using modern React patterns and best practices.

## Requirements Summary

- **Authentication Method**: Cookie-based approach (maintain compatibility)
- **Access Control**: All features require authentication
- **Login State**: Persistent login state
- **UI Component**: Dedicated auth component
- **Backend Integration**: Previous version approach (cookie monitoring)
- **State Management**: Separate auth store with persistence
- **Error Handling**: Re-authentication on auth failures
- **Security**: Always validate with backend
- **Compatibility**: Maintain compatibility with previous extension

---

## Technical Architecture

### 1. Authentication Flow

```
User Opens Extension → Check Auth State →
├─ Authenticated: Show Main UI
└─ Not Authenticated: Show Auth Component
```

### 2. Session Management

```
Cookie Monitoring → Session Validation → User ID Extraction →
State Update → Feature Access Control
```

### 3. Component Hierarchy

```
App.jsx
├─ AuthGuard (New)
│   ├─ AuthComponent (New) - When not authenticated
│   └─ MainApp - When authenticated
│       ├─ Navbar
│       ├─ HeroContainer
│       └─ Footer
```

---

## Implementation Plan

### Phase 1: Core Infrastructure Setup

#### 1.1 Auth Store Creation

**File**: `src/store/authStore.js`

**Features**:

- Zustand store for auth state management
- Persistent state using Chrome storage
- Actions for login/logout/validation
- User data management

**State Structure**:

```javascript
{
  isAuthenticated: boolean,
  user: {
    id: string,
    email: string,
    session: object
  },
  isLoading: boolean,
  error: string | null,
  lastChecked: timestamp
}
```

**Actions**:

- `checkAuth()` - Validate current session
- `setAuthenticated(user)` - Set authenticated state
- `setUnauthenticated()` - Clear auth state
- `setLoading(boolean)` - Loading state
- `setError(string)` - Error handling

#### 1.2 Auth Service Creation

**File**: `src/services/authService.js`

**Features**:

- Cookie monitoring and validation
- Session extraction and parsing
- Backend communication
- Error handling and retry logic

**Methods**:

- `getSession()` - Get current session from cookie
- `validateSession(session)` - Validate session with backend
- `extractUserId(session)` - Extract user ID from session
- `setupCookieListener()` - Monitor cookie changes
- `cleanup()` - Cleanup listeners

#### 1.3 Background Script Enhancement

**File**: `public/background.js`

**Enhancements**:

- Add auth state management
- Implement cookie monitoring
- Handle auth-related messages
- User ID retrieval functionality

**New Message Handlers**:

- `getUserId` - Return current user ID
- `checkAuth` - Check authentication status
- `authStateChanged` - Notify of auth state changes

### Phase 2: UI Components

#### 2.1 Auth Component

**File**: `src/components/AuthComponent.jsx`

**Features**:

- Clean, modern authentication UI
- Sign in and sign up buttons
- Loading states and error handling
- Consistent with existing design system

**UI Elements**:

- Amurex logo and branding
- Sign in button (opens web app)
- Sign up button (opens web app)
- Loading spinner
- Error messages
- Help text

**Styling**:

- Dark theme consistency
- Responsive design
- Smooth animations
- Accessible components

#### 2.2 Auth Guard Component

**File**: `src/components/AuthGuard.jsx`

**Features**:

- Conditional rendering based on auth state
- Loading state management
- Error boundary for auth failures
- Seamless transitions

**Logic**:

- Check auth state on mount
- Show loading while checking
- Render auth component if not authenticated
- Render main app if authenticated
- Handle auth state changes

### Phase 3: Integration & Configuration

#### 3.1 App.jsx Updates

**File**: `src/App.jsx`

**Changes**:

- Wrap entire app with AuthGuard
- Remove direct component rendering
- Add auth state management
- Handle auth-related routing

#### 3.2 Config Updates

**File**: `src/lib/config.js`

**Additions**:

- Auth-related configuration
- Web app URLs for sign in/up
- Cookie configuration
- Backend auth endpoints

**New Config**:

```javascript
export const AUTH_CONFIG = {
  BASE_URL_WEB: 'https://app.amurex.ai',
  SESSION_COOKIE_NAME: 'amurex_session',
  SESSION_DOMAIN: 'app.amurex.ai',
  SIGNIN_URL: 'https://app.amurex.ai/signin?extension=true',
  SIGNUP_URL: 'https://app.amurex.ai/signup?extension=true',
  SETTINGS_URL: 'https://app.amurex.ai/settings',
  SESSION_CHECK_INTERVAL: 30000, // 30 seconds
  MAX_RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
};
```

#### 3.3 Manifest Updates

**File**: `public/manifest.json`

**Required Permissions**:

- `cookies` - For session monitoring
- `storage` - For auth state persistence
- Host permissions for web app

**Updates**:

```json
{
  "permissions": ["storage", "downloads", "sidePanel", "cookies", "scripting"],
  "host_permissions": [
    "https://meet.google.com/*",
    "https://api.amurex.ai/*",
    "https://app.amurex.ai/*",
    "http://*/*",
    "https://*/*"
  ]
}
```

### Phase 4: State Management & Persistence

#### 4.1 Chrome Storage Integration

**File**: `src/services/storageService.js`

**Features**:

- Auth state persistence
- Session data storage
- User preferences
- Error recovery

**Storage Keys**:

- `auth_state` - Current auth state
- `user_data` - User information
- `last_auth_check` - Last validation timestamp
- `auth_errors` - Error history

#### 4.2 State Synchronization

**Features**:

- Sync between background script and UI
- Real-time auth state updates
- Cross-tab synchronization
- Offline state handling

### Phase 5: Error Handling & Recovery

#### 5.1 Error Types & Handling

**Error Categories**:

- Network errors
- Invalid session
- Expired tokens
- Cookie access denied
- Backend unavailable

**Recovery Strategies**:

- Automatic retry with exponential backoff
- Graceful degradation
- User notification
- Re-authentication prompts

#### 5.2 Error UI Components

**File**: `src/components/ErrorBoundary.jsx`

**Features**:

- Catch auth-related errors
- Display user-friendly messages
- Provide recovery actions
- Log errors for debugging

### Phase 6: Security & Validation

#### 6.1 Session Validation

**Validation Steps**:

1. Check cookie existence
2. Parse session data
3. Validate token format
4. Check expiration
5. Verify with backend
6. Extract user information

#### 6.2 Security Measures

- Secure cookie handling
- Token validation
- CSRF protection
- Rate limiting
- Input sanitization

### Phase 7: Testing & Quality Assurance

#### 7.1 Unit Tests

**Test Files**:

- `src/store/__tests__/authStore.test.js`
- `src/services/__tests__/authService.test.js`
- `src/components/__tests__/AuthComponent.test.js`

**Test Coverage**:

- Auth state management
- Cookie parsing
- Error handling
- UI interactions
- Edge cases

#### 7.2 Integration Tests

**Test Scenarios**:

- Complete auth flow
- Session expiration
- Network failures
- Cookie corruption
- Cross-tab behavior

#### 7.3 Manual Testing

**Test Cases**:

- First-time user flow
- Returning user flow
- Session expiration
- Network connectivity issues
- Browser compatibility
- Extension updates

### Phase 8: Performance & Optimization

#### 8.1 Performance Considerations

- Lazy loading of auth components
- Efficient cookie monitoring
- Minimal re-renders
- Optimized state updates
- Memory leak prevention

#### 8.2 Monitoring & Analytics

- Auth success/failure rates
- Session duration tracking
- Error frequency monitoring
- User behavior analytics

---

## File Structure

```
src/
├── components/
│   ├── AuthComponent.jsx          # New: Auth UI
│   ├── AuthGuard.jsx              # New: Auth wrapper
│   ├── ErrorBoundary.jsx          # New: Error handling
│   └── Navbar.jsx                 # Updated: Add auth features
├── services/
│   ├── authService.js             # New: Auth logic
│   └── storageService.js          # New: Storage management
├── store/
│   └── authStore.js               # New: Auth state
├── lib/
│   └── config.js                  # Updated: Add auth config
└── App.jsx                        # Updated: Add AuthGuard

public/
└── background.js                  # Updated: Add auth handling
```

---

## Implementation Timeline

### Week 1: Core Infrastructure

- [ ] Day 1-2: Auth store and service creation
- [ ] Day 3-4: Background script enhancements
- [ ] Day 5: Configuration and setup

### Week 2: UI Components

- [ ] Day 1-2: Auth component development
- [ ] Day 3-4: Auth guard and integration
- [ ] Day 5: Navbar enhancements

### Week 3: Integration & Testing

- [ ] Day 1-2: App integration and testing
- [ ] Day 3-4: Error handling and edge cases
- [ ] Day 5: Performance optimization

### Week 4: Polish & Deployment

- [ ] Day 1-2: Final testing and bug fixes
- [ ] Day 3-4: Documentation and cleanup
- [ ] Day 5: Deployment preparation

---

## Success Criteria

### Functional Requirements

- [ ] Users must authenticate to access any features
- [ ] Persistent login state across browser sessions
- [ ] Seamless integration with existing web app
- [ ] Compatible with previous extension auth system
- [ ] Real-time auth state updates

### Technical Requirements

- [ ] Clean, maintainable code structure
- [ ] Comprehensive error handling
- [ ] Performance optimization
- [ ] Security best practices
- [ ] Cross-browser compatibility

### User Experience Requirements

- [ ] Intuitive authentication flow
- [ ] Clear error messages
- [ ] Fast loading times
- [ ] Consistent design language
- [ ] Accessible interface

---

## Risk Mitigation

### Technical Risks

- **Cookie Access Issues**: Implement fallback mechanisms
- **Session Parsing Errors**: Robust error handling and validation
- **State Synchronization**: Use reliable messaging system
- **Performance Impact**: Optimize monitoring and updates

### User Experience Risks

- **Authentication Failures**: Clear error messages and recovery
- **Confusing UI**: Consistent design and clear instructions
- **Slow Performance**: Efficient state management and updates

### Compatibility Risks

- **Browser Differences**: Test across major browsers
- **Extension Updates**: Maintain backward compatibility
- **Web App Changes**: Monitor and adapt to changes

---

## Dependencies

### External Dependencies

- Existing web app authentication system
- Supabase backend services
- Chrome extension APIs
- React and Zustand libraries

### Internal Dependencies

- Existing component library
- Configuration system
- Storage utilities
- Error handling patterns

---

## Post-Implementation

### Monitoring

- Auth success/failure rates
- User engagement metrics
- Performance monitoring
- Error tracking

### Maintenance

- Regular security updates
- Performance optimization
- User feedback integration
- Feature enhancements

### Future Enhancements

- OAuth integration options
- Multi-factor authentication
- Advanced security features
- User preference management

---

_This plan provides a comprehensive roadmap for implementing authentication in the Amurex Extension while maintaining compatibility and following best practices._
