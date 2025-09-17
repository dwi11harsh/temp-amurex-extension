// speaker management

import { CONSTANTS, TIME_FORMAT } from './config.js';

export class SpeakerManager {
  constructor() {
    this.speakerObservers = new Map();
    this.activeSpeakerBuffers = new Map();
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
      timeoutId: null,
    };

    this.activeSpeakerBuffers.set(speakerId, buffer);
    return speakerId;
  }

  // update speaker buffer text
  updateSpeakerBuffer(speakerId, newText) {
    const buffer = this.activeSpeakerBuffers.get(speakerId);
    if (buffer) {
      buffer.text = newText;
      this.resetTimeout(speakerId);
    }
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

    const transcriptEntry = {
      personName: buffer.name,
      timeStamp: buffer.startTime,
      personTranscript: buffer.text,
    };

    // reset buffer
    buffer.text = '';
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
