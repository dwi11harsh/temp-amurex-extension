// amurex extension - google meet transcript extractor

console.log('Amurex Extension: Content script loaded');

// config
const AMUREX_CONFIG = {
  BASE_URL_BACKEND: 'https://api.amurex.ai',
  PLATFORM: 'gmeet',
};

// selectors with fallbacks
const SELECTOR_CONFIG = {
  transcriptContainer: [
    '[aria-label="Captions"]', // primary
    '[data-captions-container]', // fallback 1
    '.captions-container', // fallback 2
    '[role="log"]', // fallback 3
  ],
  speakerContainer: [
    '.nMcdL', // current
    '[data-speaker-container]', // fallback 1
    '.speaker-container', // fallback 2
    '[role="listitem"]', // fallback 3
  ],
  speakerName: [
    '.KcIKyf', // current
    '[data-speaker-name]', // fallback 1
    '.speaker-name', // fallback 2
    '[aria-label*="speaker"]', // fallback 3
  ],
  captions: [
    '.bh44bd', // current
    '[data-captions-text]', // fallback 1
    '.captions-text', // fallback 2
    '[aria-live="polite"]', // fallback 3
  ],
  meetingTitle: [
    '.u6vdEc', // current
    '[data-meeting-title]', // fallback 1
    '.meeting-title', // fallback 2
  ],
  videoPreview: [
    '.ZUpb4c', // current
    '[data-video-preview]', // fallback 1
    '.video-preview', // fallback 2
  ],
  username: [
    '[style="text-overflow: ellipsis; overflow: hidden;"]', // current
    '[data-username]', // fallback 1
    '.username', // fallback 2
  ],
};

// end button selectors
const END_BUTTON_SELECTORS = [
  { selector: '.google-material-icons', text: 'call_end' },
  { selector: '.google-symbols', text: 'call_end' },
];

// captions icon selectors
const CAPTIONS_ICON_SELECTORS = [
  { selector: '.material-icons-extended', text: 'closed_caption_off' },
  { selector: '.google-symbols', text: 'closed_caption_off' },
];

// time format
const TIME_FORMAT = {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
};

// constants
const CONSTANTS = {
  SPEAKER_TIMEOUT: 5000,
  MAX_RETRIES: 10,
  RETRY_DELAY: 1000,
  USERNAME_CHECK_INTERVAL: 100,
};

// dom utilities
class DOMUtils {
  // find element with fallbacks
  static findElementWithFallbacks(selectors) {
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) {
        console.log(`Found element with selector: ${selector}`);
        return element;
      }
    }
    console.warn(
      `No element found with any of the selectors: ${selectors.join(', ')}`
    );
    return null;
  }

  // find elements by selector and text
  static findElementsByText(selector, text) {
    const elements = document.querySelectorAll(selector);
    return Array.prototype.filter.call(elements, (element) => {
      return RegExp(text).test(element.textContent);
    });
  }

  // wait for element to appear
  static async waitForElement(selector, text = null) {
    if (text) {
      while (
        !Array.from(document.querySelectorAll(selector)).find(
          (element) => element.textContent === text
        )
      ) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
    } else {
      while (!document.querySelector(selector)) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
    }
    return document.querySelector(selector);
  }

  // extract speaker name from header div
  static extractSpeakerName(headerDiv) {
    if (!headerDiv) return '';

    const descendants = headerDiv.querySelectorAll('*');
    for (const el of descendants) {
      const text = (el.textContent || '').trim();
      if (text && text.toLowerCase() !== 'flex') {
        return text;
      }
    }
    return '';
  }

  // get transcript element
  static getTranscriptElement() {
    return this.findElementWithFallbacks(SELECTOR_CONFIG.transcriptContainer);
  }

  // get video preview element
  static getVideoPreviewElement() {
    return this.findElementWithFallbacks(SELECTOR_CONFIG.videoPreview);
  }

  // get username element
  static getUsernameElement() {
    return this.findElementWithFallbacks(SELECTOR_CONFIG.username);
  }

  // dim transcript element
  static dimTranscriptElement(element) {
    if (element) {
      element.style.position = 'absolute';
      if (element.firstChild) {
        element.firstChild.style.opacity = 0.2;
      }
    }
  }
}

// speaker management
class SpeakerManager {
  constructor(transcriptManager = null) {
    this.transcriptManager = transcriptManager; // Inject dependency
    this.speakerObservers = new Map();
    this.activeSpeakerBuffers = new Map();
    this.lastSavedContent = new Map(); // Track last saved content per speaker
  }

  // create speaker buffer
  createSpeakerBuffer(speakerName, captionsText) {
    const speakerId = Date.now();
    const buffer = {
      name: speakerName,
      startTime: new Date()
        .toLocaleString('default', TIME_FORMAT)
        .toUpperCase(),
      text: captionsText,
      lastSeenText: captionsText, // Track what we last saw from DOM
      timeoutId: null,
    };

    this.activeSpeakerBuffers.set(speakerId, buffer);
    return speakerId;
  }

  // update speaker buffer text
  updateSpeakerBuffer(speakerId, newText) {
    const buffer = this.activeSpeakerBuffers.get(speakerId);
    if (buffer && newText !== buffer.lastSeenText) {
      // Replace buffer text with the new cumulative text from Google Meet
      // The buffer will contain the full cumulative text until timeout
      buffer.text = newText;
      buffer.lastSeenText = newText;
      this.resetTimeout(speakerId);
    }
  }

  // extract only new content from cumulative text
  extractNewContent(currentText, newText) {
    if (!currentText) return newText;

    // Simple word-based diffing
    const currentWords = currentText.trim().split(/\s+/);
    const newWords = newText.trim().split(/\s+/);

    // Find where the new content starts by comparing word by word
    let newStartIndex = 0;
    for (let i = 0; i < Math.min(currentWords.length, newWords.length); i++) {
      if (currentWords[i] === newWords[i]) {
        newStartIndex = i + 1;
      } else {
        break;
      }
    }

    // Return only the new words
    return newWords.slice(newStartIndex).join(' ');
  }

  // reset timeout for speaker
  resetTimeout(speakerId) {
    const buffer = this.activeSpeakerBuffers.get(speakerId);
    if (buffer) {
      if (buffer.timeoutId) {
        clearTimeout(buffer.timeoutId);
      }
      buffer.timeoutId = setTimeout(() => {
        this.processSpeakerTranscript(speakerId);
      }, CONSTANTS.SPEAKER_TIMEOUT);
    }
  }

  // process speaker transcript
  processSpeakerTranscript(speakerId, isFinal = false) {
    const buffer = this.activeSpeakerBuffers.get(speakerId);
    if (!buffer || !buffer.text.trim()) return null;

    // Extract only new content since last save
    const lastSaved = this.lastSavedContent.get(speakerId) || '';
    const newContent = this.extractNewContent(lastSaved, buffer.text);

    if (!newContent) {
      console.log('No new content to save for speaker:', buffer.name);
      return null; // No new content to save
    }

    const transcriptEntry = {
      personName: buffer.name,
      timeStamp: buffer.startTime,
      personTranscript: newContent, // Save only the new content
    };

    // Save the entry through transcript manager (FIX: This was missing!)
    if (this.transcriptManager) {
      this.transcriptManager.addTranscriptEntry(transcriptEntry);
    } else {
      console.warn(
        'TranscriptManager not available, entry not saved:',
        transcriptEntry
      );
    }

    // Mark current full text as saved to prevent duplicates
    this.lastSavedContent.set(speakerId, buffer.text);

    // reset buffer for next segment
    buffer.text = '';
    buffer.lastSeenText = '';
    buffer.startTime = new Date()
      .toLocaleString('default', TIME_FORMAT)
      .toUpperCase();

    // clear timeout
    if (buffer.timeoutId) {
      clearTimeout(buffer.timeoutId);
      buffer.timeoutId = null;
    }

    // cleanup if final
    if (isFinal) {
      this.cleanupSpeaker(speakerId);
    }

    return transcriptEntry;
  }

  // cleanup speaker
  cleanupSpeaker(speakerId) {
    const observer = this.speakerObservers.get(speakerId);
    if (observer) {
      observer.disconnect();
      this.speakerObservers.delete(speakerId);
    }
    this.activeSpeakerBuffers.delete(speakerId);
  }

  // cleanup all speakers
  cleanupAllSpeakers() {
    this.speakerObservers.forEach((observer, speakerId) => {
      this.processSpeakerTranscript(speakerId, true);
    });
  }

  // get speaker buffer
  getSpeakerBuffer(speakerId) {
    return this.activeSpeakerBuffers.get(speakerId);
  }

  // add speaker observer
  addSpeakerObserver(speakerId, observer) {
    this.speakerObservers.set(speakerId, observer);
  }
}

// transcript management
class TranscriptManager {
  constructor() {
    this.speakerManager = new SpeakerManager(this); // Pass self as dependency
    this.transcript = [];
    this.transcriptObserver = null;
    this.isErrorCaptured = false;
  }

  // setup transcript monitoring
  setupTranscriptMonitoring() {
    const transcriptElement = DOMUtils.getTranscriptElement();
    if (transcriptElement) {
      this.startTranscriptObserver(transcriptElement);
      return true;
    }
    return false;
  }

  // start transcript observer
  startTranscriptObserver(transcriptElement) {
    console.log('Transcript container found, setting up monitoring');

    // dim transcript
    DOMUtils.dimTranscriptElement(transcriptElement);

    // create observer
    this.transcriptObserver = new MutationObserver((mutationsList) => {
      this.handleTranscriptMutations(mutationsList);
    });

    // start observing
    this.transcriptObserver.observe(transcriptElement, {
      childList: true,
      subtree: true,
    });

    console.log('Transcript monitoring started');
  }

  // handle transcript mutations
  handleTranscriptMutations(mutationsList) {
    mutationsList.forEach((mutation) => {
      try {
        this.processAddedNodes(mutation.addedNodes);
        this.processRemovedNodes(mutation.removedNodes);
      } catch (error) {
        if (!this.isErrorCaptured) {
          console.error('Transcript observer error:', error);
          this.isErrorCaptured = true;
        }
      }
    });
  }

  // process added nodes
  processAddedNodes(addedNodes) {
    addedNodes.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const speakerContainer = this.findSpeakerContainer(node);
        if (speakerContainer) {
          this.handleNewSpeaker(node);
        }
      }
    });
  }

  // process removed nodes
  processRemovedNodes(removedNodes) {
    removedNodes.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        if (this.isSpeakerContainer(node)) {
          this.speakerManager.cleanupAllSpeakers();
        }
      }
    });
  }

  // find speaker container
  findSpeakerContainer(node) {
    for (const selector of SELECTOR_CONFIG.speakerContainer) {
      if (node.classList.contains(selector.slice(1))) {
        return node;
      }
    }
    return null;
  }

  // check if node is speaker container
  isSpeakerContainer(node) {
    return SELECTOR_CONFIG.speakerContainer.some((selector) =>
      node.classList.contains(selector.slice(1))
    );
  }

  // handle new speaker
  handleNewSpeaker(node) {
    console.log('New speaker container detected');

    const { speakerName, captionsDiv } = this.extractSpeakerData(node);

    if (!speakerName || !captionsDiv) {
      console.warn('Missing speaker name or captions div');
      return;
    }

    const captionsText = captionsDiv.textContent.trim();
    console.log(`Speaker: ${speakerName}, Text: ${captionsText}`);

    // create speaker buffer
    const speakerId = this.speakerManager.createSpeakerBuffer(
      speakerName,
      captionsText
    );

    // setup captions observer
    this.setupCaptionsObserver(speakerId, captionsDiv);

    // set initial timeout
    this.speakerManager.resetTimeout(speakerId);
  }

  // extract speaker data
  extractSpeakerData(node) {
    const headerDiv = node?.children?.[0] || null;
    let captionsDiv = node?.children?.[1] || null;

    // fallback to selectors
    if (!captionsDiv) {
      captionsDiv = DOMUtils.findElementWithFallbacks(SELECTOR_CONFIG.captions);
    }

    // extract speaker name
    let speakerName = DOMUtils.extractSpeakerName(headerDiv);

    // fallback to selector
    if (!speakerName) {
      const speakerNameElement = DOMUtils.findElementWithFallbacks(
        SELECTOR_CONFIG.speakerName
      );
      if (speakerNameElement) {
        speakerName = speakerNameElement.textContent.trim();
      }
    }

    return { speakerName, captionsDiv };
  }

  // setup captions observer
  setupCaptionsObserver(speakerId, captionsDiv) {
    const captionsObserver = new MutationObserver(() => {
      const buffer = this.speakerManager.getSpeakerBuffer(speakerId);
      if (buffer && captionsDiv) {
        const newText = captionsDiv.textContent.trim();
        this.speakerManager.updateSpeakerBuffer(speakerId, newText);
      }
    });

    captionsObserver.observe(captionsDiv, {
      childList: true,
      characterData: true,
      subtree: true,
    });

    this.speakerManager.addSpeakerObserver(speakerId, captionsObserver);
  }

  // add transcript entry
  addTranscriptEntry(entry) {
    this.transcript.push(entry);
    this.saveTranscript();
    console.log('New transcript entry:', entry);
  }

  // save transcript to storage
  saveTranscript() {
    chrome.storage.local.set({ transcript: this.transcript }, () => {
      console.log('Transcript saved to Chrome storage');
    });
  }

  // get transcript
  getTranscript() {
    return this.transcript;
  }

  // cleanup
  cleanup() {
    if (this.transcriptObserver) {
      this.transcriptObserver.disconnect();
    }
    this.speakerManager.cleanupAllSpeakers();
  }
}

// meeting management
class MeetingManager {
  constructor() {
    this.hasMeetingStarted = false;
    this.hasMeetingEnded = false;
    this.userName = 'You';
    this.meetingTitle = document.title;
    this.meetingStartTimeStamp = this.getFormattedTimestamp();
    this.transcriptManager = new TranscriptManager();
  }

  // get formatted timestamp
  getFormattedTimestamp() {
    return new Date()
      .toLocaleString('default', TIME_FORMAT)
      .replace(/[/:]/g, '-')
      .toUpperCase();
  }

  // setup meeting for ui type
  async setupMeeting(uiType) {
    console.log(`Setting up meeting routines for UI type: ${uiType}`);

    const { meetingEndIconData, captionsIconData } =
      this.getUISelectors(uiType);

    // wait for video preview
    const videoPreview = DOMUtils.getVideoPreviewElement();
    if (videoPreview) {
      console.log('Video preview found, meeting starting');
    }

    // wait for meeting end button
    try {
      await DOMUtils.waitForElement(
        meetingEndIconData.selector,
        meetingEndIconData.text
      );
      await this.handleMeetingStart(meetingEndIconData, captionsIconData);
    } catch (error) {
      console.error('Error setting up meeting:', error);
    }
  }

  // get ui selectors
  getUISelectors(uiType) {
    const meetingEndIconData = { selector: '', text: '' };
    const captionsIconData = { selector: '', text: '' };

    switch (uiType) {
      case 1:
        meetingEndIconData.selector = '.google-material-icons';
        meetingEndIconData.text = 'call_end';
        captionsIconData.selector = '.material-icons-extended';
        captionsIconData.text = 'closed_caption_off';
        break;
      case 2:
        meetingEndIconData.selector = '.google-symbols';
        meetingEndIconData.text = 'call_end';
        captionsIconData.selector = '.google-symbols';
        captionsIconData.text = 'closed_caption_off';
        break;
    }

    return { meetingEndIconData, captionsIconData };
  }

  // handle meeting start
  async handleMeetingStart(meetingEndIconData, captionsIconData) {
    console.log('Meeting end button found - meeting has started');
    this.hasMeetingStarted = true;

    // save previous meeting transcript if it exists
    await this.savePreviousMeetingTranscript();

    // clear current transcript for new meeting
    this.transcriptManager.transcript = [];
    chrome.storage.local.set({ transcript: [] }, () => {
      console.log('Transcript cleared for new meeting');
    });

    // save meeting metadata
    this.saveMeetingMetadata();

    // get username
    this.captureUsername();

    // enable captions
    this.enableCaptions(captionsIconData);

    // setup transcript monitoring
    await this.setupTranscriptMonitoring();

    // setup meeting end detection
    this.setupMeetingEndDetection(meetingEndIconData);
  }

  // generate unique meeting ID
  generateMeetingId() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    return `meet_${timestamp}_${random}`;
  }

  // save meeting metadata
  saveMeetingMetadata() {
    const meetingId = this.generateMeetingId();
    chrome.storage.local.set({
      mId: meetingId,
      userName: this.userName,
      meetingStartTimeStamp: this.meetingStartTimeStamp,
      meetingTitle: this.meetingTitle,
      platform: 'gmeet',
      hasMeetingStarted: this.hasMeetingStarted,
      hasMeetingEnded: this.hasMeetingEnded,
    });
    console.log('Meeting metadata saved with ID:', meetingId);
  }

  // capture username
  captureUsername() {
    const usernameElement = DOMUtils.getUsernameElement();
    if (usernameElement) {
      const captureInterval = setInterval(() => {
        const name = usernameElement.textContent;
        if (name && name !== this.userName) {
          this.userName = name;
          chrome.storage.local.set({ userName: this.userName });
          clearInterval(captureInterval);
        }
      }, CONSTANTS.USERNAME_CHECK_INTERVAL);
    }
  }

  // enable captions
  enableCaptions(captionsIconData) {
    const captionsButton = DOMUtils.findElementsByText(
      captionsIconData.selector,
      captionsIconData.text
    )[0];

    if (captionsButton) {
      console.log('Enabling captions automatically');
      captionsButton.click();
    }
  }

  // setup transcript monitoring
  async setupTranscriptMonitoring() {
    let retryCount = 0;

    const waitForTranscript = () => {
      if (this.transcriptManager.setupTranscriptMonitoring()) {
        return;
      }

      if (retryCount < CONSTANTS.MAX_RETRIES) {
        retryCount++;
        console.log(
          `Transcript element not found, retrying... (${retryCount}/${CONSTANTS.MAX_RETRIES})`
        );
        setTimeout(waitForTranscript, CONSTANTS.RETRY_DELAY);
      } else {
        console.warn('Transcript element not found after maximum retries');
      }
    };

    waitForTranscript();
  }

  // setup meeting end detection
  setupMeetingEndDetection(meetingEndIconData) {
    const endButton = DOMUtils.findElementsByText(
      meetingEndIconData.selector,
      meetingEndIconData.text
    )[0];

    if (endButton) {
      endButton.parentElement.parentElement.addEventListener('click', () => {
        this.handleMeetingEnd();
      });
    }
  }

  // handle meeting end
  handleMeetingEnd() {
    console.log('Meeting end button clicked');
    this.hasMeetingEnded = true;

    // process remaining transcripts
    this.transcriptManager.cleanup();

    // save final transcript
    const finalTranscript = this.transcriptManager.getTranscript();
    chrome.storage.local.set(
      {
        transcript: finalTranscript,
        hasMeetingEnded: this.hasMeetingEnded,
      },
      () => {
        console.log('Final transcript saved');
      }
    );

    // save as previous meeting transcript
    this.savePreviousMeetingTranscript();

    // trigger summary generation for the completed meeting
    this.triggerSummaryGeneration(finalTranscript);

    // log final transcript
    console.log('Final transcript:', finalTranscript);
  }

  // trigger summary generation
  async triggerSummaryGeneration(transcript) {
    try {
      if (!transcript || transcript.length === 0) {
        console.log('No transcript available for summary generation');
        return;
      }

      console.log('Triggering summary generation for completed meeting');

      // Send message to background script to generate summary
      chrome.runtime.sendMessage(
        {
          action: 'generateSummary',
          transcript: transcript,
          meetingId: this.generateMeetingId(),
          meetingTitle: this.meetingTitle,
          meetingStartTime: this.meetingStartTimeStamp,
          userName: this.userName,
        },
        (response) => {
          if (chrome.runtime.lastError) {
            console.error(
              'Failed to trigger summary generation:',
              chrome.runtime.lastError
            );
          } else {
            console.log('Summary generation triggered:', response);
          }
        }
      );
    } catch (error) {
      console.error('Error triggering summary generation:', error);
    }
  }

  // save previous meeting transcript
  async savePreviousMeetingTranscript() {
    try {
      const currentTranscript = this.transcriptManager.getTranscript();
      if (currentTranscript && currentTranscript.length > 0) {
        const meetingMetadata = {
          id: this.generateMeetingId(),
          title: this.meetingTitle,
          startTime: this.meetingStartTimeStamp,
          userName: this.userName,
          platform: 'gmeet',
        };

        chrome.storage.local.set(
          {
            previousMeetingTranscript: {
              data: currentTranscript,
              meetingMetadata: meetingMetadata,
              timestamp: Date.now(),
            },
          },
          () => {
            console.log('Previous meeting transcript saved');
          }
        );
      }
    } catch (error) {
      console.error('Error saving previous meeting transcript:', error);
    }
  }

  // get meeting state
  getMeetingState() {
    return {
      hasMeetingStarted: this.hasMeetingStarted,
      hasMeetingEnded: this.hasMeetingEnded,
      userName: this.userName,
      meetingTitle: this.meetingTitle,
      meetingStartTimeStamp: this.meetingStartTimeStamp,
    };
  }
}

// main amurex extension class
class AmurexExtension {
  constructor() {
    this.meetingManager = new MeetingManager();
    this.isInitialized = false;
  }

  // initialize extension
  async initialize() {
    if (this.isInitialized) return;

    console.log('Initializing Amurex Extension for Google Meet');

    // set platform and initialize meeting state
    chrome.storage.local.set({
      platform: AMUREX_CONFIG.PLATFORM,
      hasMeetingStarted: false,
      hasMeetingEnded: false,
    });
    console.log('Google Meet platform local variable has been set');

    // setup for both ui versions
    await Promise.all([
      this.meetingManager.setupMeeting(1), // pre-july 2024 ui
      this.meetingManager.setupMeeting(2), // post-july 2024 ui
    ]);

    this.isInitialized = true;
    console.log('Amurex Extension: Content script initialization complete');
  }

  // get extension state
  getState() {
    return {
      isInitialized: this.isInitialized,
      meetingState: this.meetingManager.getMeetingState(),
    };
  }

  // cleanup extension
  cleanup() {
    this.meetingManager.transcriptManager.cleanup();
  }
}

// initialize extension
const extension = new AmurexExtension();
extension.initialize().catch(console.error);

// cleanup on page unload
window.addEventListener('beforeunload', () => {
  extension.cleanup();
});
