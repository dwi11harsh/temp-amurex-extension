// Notification service for toast notifications and Chrome notifications
// Provides user feedback for various actions

class NotificationService {
  constructor() {
    this.notifications = [];
    this.nextId = 1;
    this.defaultDuration = 3000; // 3 seconds
  }

  /**
   * Show a toast notification
   * @param {string} message - The notification message
   * @param {string} type - The notification type (success, error, warning, info)
   * @param {number} duration - Duration in milliseconds (optional)
   */
  showToast(message, type = 'info', duration = this.defaultDuration) {
    const notification = {
      id: this.nextId++,
      message,
      type,
      duration,
      timestamp: Date.now(),
    };

    this.notifications.push(notification);
    this.dispatchNotificationEvent(notification);

    // Auto-remove after duration
    if (duration > 0) {
      setTimeout(() => {
        this.removeNotification(notification.id);
      }, duration);
    }

    return notification.id;
  }

  /**
   * Show a Chrome notification
   * @param {string} title - The notification title
   * @param {string} message - The notification message
   * @param {string} type - The notification type
   * @param {Object} options - Additional Chrome notification options
   */
  async showChromeNotification(title, message, type = 'basic', options = {}) {
    try {
      // Check if notifications are supported
      if (!('Notification' in window)) {
        console.warn('This browser does not support notifications');
        return;
      }

      // Request permission if not granted
      if (Notification.permission === 'default') {
        await Notification.requestPermission();
      }

      if (Notification.permission !== 'granted') {
        console.warn('Notification permission not granted');
        return;
      }

      const notificationOptions = {
        body: message,
        icon: '/icon.png',
        badge: '/icon.png',
        tag: `amurex-${type}`,
        requireInteraction: false,
        silent: false,
        ...options,
      };

      const notification = new Notification(title, notificationOptions);

      // Auto-close after 5 seconds
      setTimeout(() => {
        notification.close();
      }, 5000);

      return notification;
    } catch (error) {
      console.error('Error showing Chrome notification:', error);
    }
  }

  /**
   * Remove a notification by ID
   * @param {number} id - The notification ID
   */
  removeNotification(id) {
    this.notifications = this.notifications.filter((n) => n.id !== id);
    this.dispatchNotificationEvent({ id, removed: true });
  }

  /**
   * Clear all notifications
   */
  clearAll() {
    this.notifications = [];
    this.dispatchNotificationEvent({ clearAll: true });
  }

  /**
   * Dispatch notification event for UI components
   * @param {Object} notification - The notification object
   */
  dispatchNotificationEvent(notification) {
    const event = new CustomEvent('amurex-notification', {
      detail: notification,
    });
    window.dispatchEvent(event);
  }

  // Convenience methods for different notification types

  /**
   * Show success notification
   */
  success(message, duration = this.defaultDuration) {
    return this.showToast(message, 'success', duration);
  }

  /**
   * Show error notification
   */
  error(message, duration = this.defaultDuration * 2) {
    return this.showToast(message, 'error', duration);
  }

  /**
   * Show warning notification
   */
  warning(message, duration = this.defaultDuration) {
    return this.showToast(message, 'warning', duration);
  }

  /**
   * Show info notification
   */
  info(message, duration = this.defaultDuration) {
    return this.showToast(message, 'info', duration);
  }

  // Specific notification methods for common actions

  /**
   * Notify file upload success
   */
  fileUploadSuccess(fileName) {
    this.success(`File "${fileName}" uploaded successfully!`);
  }

  /**
   * Notify file upload error
   */
  fileUploadError(fileName, error) {
    this.error(`Failed to upload "${fileName}": ${error}`);
  }

  /**
   * Notify WebSocket connection status
   */
  connectionStatus(status) {
    switch (status) {
      case 'connected':
        this.success('Connected to live suggestions');
        break;
      case 'disconnected':
        this.warning('Disconnected from live suggestions');
        break;
      case 'error':
        this.error('Connection error - suggestions may not work');
        break;
      case 'reconnecting':
        this.info('Reconnecting to live suggestions...');
        break;
    }
  }

  /**
   * Notify suggestion received
   */
  suggestionReceived() {
    this.info('New suggestion available!');
  }

  /**
   * Notify copy to clipboard
   */
  copySuccess() {
    this.success('Copied to clipboard!');
  }

  /**
   * Notify authentication status
   */
  authStatus(isAuthenticated) {
    if (isAuthenticated) {
      this.success('Successfully authenticated');
    } else {
      this.warning('Please sign in to use all features');
    }
  }

  /**
   * Notify summary generation
   */
  summaryGenerated() {
    this.success('Meeting summary generated!');
  }

  /**
   * Notify summary generation error
   */
  summaryError(error) {
    this.error(`Failed to generate summary: ${error}`);
  }
}

// Create and export singleton instance
export const notificationService = new NotificationService();

// Export the class for testing
export { NotificationService };
