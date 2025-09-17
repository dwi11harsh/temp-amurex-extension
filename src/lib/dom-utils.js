// dom utilities

import { SELECTOR_CONFIG } from './config.js';

export class DOMUtils {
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
