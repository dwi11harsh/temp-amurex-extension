// Auth configuration
const AUTH_CONFIG = {
  BASE_URL_WEB: 'https://app.amurex.ai',
  COOKIE_NAME: 'amurex_session',
  SESSION_CHECK_INTERVAL: 30000, // 30 seconds
};

// Auth state management
let authState = {
  isAuthenticated: false,
  userId: null,
  userEmail: null,
  lastChecked: null,
};

// Message handlers
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case 'getUserId':
      sendResponse({ userId: authState.userId });
      break;
    case 'checkAuth':
      checkAuthentication().then(sendResponse);
      return true; // Keep message channel open for async response
    case 'getAuthState':
      sendResponse(authState);
      break;
    case 'authStateChanged':
      // Notify all tabs about auth state change
      notifyAuthStateChange();
      break;
    case 'generateSummary':
      generateSummary(request)
        .then(sendResponse)
        .catch((error) => {
          console.error('Summary generation failed:', error);
          sendResponse({ error: error.message });
        });
      return true; // Keep message channel open for async response
    default:
      sendResponse({ error: 'Unknown action' });
  }
});

// Get session cookie and extract user data
async function getSessionCookie() {
  try {
    const cookie = await chrome.cookies.get({
      url: AUTH_CONFIG.BASE_URL_WEB,
      name: AUTH_CONFIG.COOKIE_NAME,
    });

    if (!cookie || !cookie.value) {
      return null;
    }

    const sessionData = JSON.parse(decodeURIComponent(cookie.value));
    return sessionData;
  } catch (error) {
    console.error('Error getting session cookie:', error);
    return null;
  }
}

// Extract user ID from session data
function extractUserId(sessionData) {
  if (!sessionData || !sessionData.user) {
    return null;
  }
  return sessionData.user.id;
}

// Extract user email from session data
function extractUserEmail(sessionData) {
  if (!sessionData || !sessionData.user) {
    return null;
  }
  return sessionData.user.email;
}

// Check if session is valid (not expired)
function isSessionValid(sessionData) {
  if (!sessionData || !sessionData.expires_at) {
    return false;
  }

  const currentTime = Date.now() / 1000; // Convert to seconds
  return sessionData.expires_at > currentTime;
}

// Check authentication status
async function checkAuthentication() {
  try {
    const sessionData = await getSessionCookie();

    if (!sessionData) {
      // No session cookie found
      updateAuthState(false, null, null);
      return { isAuthenticated: false, userId: null, userEmail: null };
    }

    if (!isSessionValid(sessionData)) {
      // Session expired
      updateAuthState(false, null, null);
      return { isAuthenticated: false, userId: null, userEmail: null };
    }

    // Valid session found
    const userId = extractUserId(sessionData);
    const userEmail = extractUserEmail(sessionData);

    updateAuthState(true, userId, userEmail);
    return { isAuthenticated: true, userId, userEmail };
  } catch (error) {
    console.error('Auth check error:', error);
    updateAuthState(false, null, null);
    return { isAuthenticated: false, userId: null, userEmail: null };
  }
}

// Update auth state and notify listeners
function updateAuthState(isAuthenticated, userId, userEmail) {
  const previousState = { ...authState };

  authState = {
    isAuthenticated,
    userId,
    userEmail,
    lastChecked: Date.now(),
  };

  // Notify if auth state changed
  if (previousState.isAuthenticated !== isAuthenticated) {
    notifyAuthStateChange();
  }
}

// Notify all tabs about auth state change
function notifyAuthStateChange() {
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach((tab) => {
      chrome.tabs
        .sendMessage(tab.id, {
          action: 'authStateChanged',
          authState: authState,
        })
        .catch(() => {
          // Ignore errors for tabs that don't have content script
        });
    });
  });
}

// Monitor cookie changes
chrome.cookies.onChanged.addListener((changeInfo) => {
  const cookie = changeInfo.cookie;

  // Check if it's the amurex_session cookie from our domain
  if (
    cookie.name === AUTH_CONFIG.COOKIE_NAME &&
    cookie.domain.includes('amurex.ai')
  ) {
    // Debounce cookie changes to avoid excessive checks
    clearTimeout(cookieChangeTimeout);
    cookieChangeTimeout = setTimeout(() => {
      checkAuthentication();
    }, 1000);
  }
});

// Periodic auth check
setInterval(() => {
  checkAuthentication();
}, AUTH_CONFIG.SESSION_CHECK_INTERVAL);

// Initialize auth state on startup
chrome.runtime.onStartup.addListener(() => {
  checkAuthentication();
});

chrome.runtime.onInstalled.addListener(() => {
  checkAuthentication();
});

// Side panel functionality
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// Variable for cookie change debouncing
let cookieChangeTimeout;

// Summary generation configuration
const SUMMARY_CONFIG = {
  BASE_URL_BACKEND: 'https://api.amurex.ai',
  ENDPOINT: '/end_meeting',
};

// Generate summary from transcript
async function generateSummary(request) {
  try {
    const { transcript, meetingId, meetingTitle, meetingStartTime, userName } =
      request;

    if (!transcript || transcript.length === 0) {
      throw new Error('No transcript data provided');
    }

    if (!authState.isAuthenticated || !authState.userId) {
      throw new Error('User not authenticated');
    }

    console.log('Generating summary for meeting:', meetingId);

    // Format transcript for API
    const formattedTranscript = formatTranscriptForAPI(transcript);

    // Prepare request body
    const requestBody = {
      transcript: formattedTranscript,
      meeting_id: meetingId,
      user_id: authState.userId,
    };

    // Make API request
    const response = await fetch(
      `${SUMMARY_CONFIG.BASE_URL_BACKEND}${SUMMARY_CONFIG.ENDPOINT}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(requestBody),
      }
    );

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();

    // Validate response
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid response format from API');
    }

    const summaryData = {
      summary: data.notes_content || '',
      actionItems: data.action_items || '',
      meetingId: meetingId,
      meetingTitle: meetingTitle,
      meetingStartTime: meetingStartTime,
      userName: userName,
      timestamp: Date.now(),
    };

    // Save summary to storage
    await chrome.storage.local.set({
      summary: summaryData,
      previousMeetingSummary: summaryData, // Also save as previous meeting summary
    });

    console.log('Summary generated and saved successfully');

    return {
      success: true,
      summary: summaryData.summary,
      actionItems: summaryData.actionItems,
    };
  } catch (error) {
    console.error('Summary generation failed:', error);
    throw error;
  }
}

// Format transcript for API consumption
function formatTranscriptForAPI(transcriptEntries) {
  if (!Array.isArray(transcriptEntries) || transcriptEntries.length === 0) {
    throw new Error('No transcript data available');
  }

  try {
    const formattedTranscript = transcriptEntries
      .map((entry) => {
        if (entry.personName && entry.timeStamp && entry.personTranscript) {
          return `${entry.personName} (${entry.timeStamp})\n${entry.personTranscript}\n`;
        } else if (entry.speaker && entry.timestamp && entry.message) {
          return `${entry.speaker} (${entry.timestamp})\n${entry.message}\n`;
        } else if (entry.speaker && entry.message) {
          return `${entry.speaker}: ${entry.message}\n`;
        }
        return '';
      })
      .filter((entry) => entry.trim() !== '')
      .join('');

    if (!formattedTranscript.trim()) {
      throw new Error('No valid transcript content found');
    }

    return formattedTranscript;
  } catch (error) {
    console.error('Transcript formatting failed:', error);
    throw new Error(`Failed to format transcript: ${error.message}`);
  }
}
