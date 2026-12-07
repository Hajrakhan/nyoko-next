import envConsts from "@/lib/utils/constants/env";
import { AuthTokenService } from "./auth_service";

// Storage keys
const STORAGE_KEY = "nyoko";
const DEVICE_ID_KEY = "analytics_device_id";
const USER_ID_KEY = "analytics_user_id";
const USER_LINKED_KEY = "analytics_user_linked";

// Valid event types
const VALID_EVENT_TYPES = [
  "page_view",
  "user_action",
  "system_event",
  "error",
  "performance",
] as const;

// Valid action categories
const VALID_ACTION_CATEGORIES = [
  "navigation",
  "authentication",
  "booking",
  "payment",
  "profile",
  "search",
  "chat",
  "review",
  "file_upload",
  "other",
] as const;

type EventType = (typeof VALID_EVENT_TYPES)[number];
type ActionCategory = (typeof VALID_ACTION_CATEGORIES)[number];

interface Activity {
  action_name: string;
  event_type: EventType;
  action_category: ActionCategory;
  user?: number | null;
  page_url?: string | null;
  page_title?: string | null;
  referrer_url?: string | null;
  action_description?: string | null;
  duration?: number | null;
  screen_resolution?: string | null;
  browser?: string | null;
  os?: string | null;
  metadata?: Record<string, unknown>;
}

interface ActivityLog extends Activity {
  device_id: string;
}

class AnalyticsService {
  private static deviceId: string | null = null;
  private static userId: string | null = null;
  private static activityQueue: Activity[] = [];
  private static isInitialized: boolean = false;
  private static isSending: boolean = false;
  private static lastInitTime: number = 0;
  private static readonly INIT_GRACE_PERIOD_MS = 5000; // 5 seconds grace period
  private static flushTimeout: ReturnType<typeof setTimeout> | null = null;

  /**
   * Initialize analytics service - call this when app starts
   */
  static async initialize(): Promise<void> {
    // Check if already initialized
    if (this.isInitialized) {
      console.log("Analytics already initialized, skipping");
      return;
    }

    // Check grace period to prevent rapid re-initialization
    const now = Date.now();
    if (
      this.lastInitTime > 0 &&
      now - this.lastInitTime < this.INIT_GRACE_PERIOD_MS
    ) {
      console.log("Analytics initialization skipped (within grace period)");
      return;
    }

    this.lastInitTime = now;

    try {
      // Reset only in-memory state, preserve device ID in storage
      this._resetInMemoryState();

      // Load existing device ID from storage
      this._loadDeviceId();

      // Create device session only if device ID doesn't exist
      await this._createDeviceSession();
      await this._checkAndLinkUser();

      this.isInitialized = true;

      // Track app startup
      this.trackSystemEvent("app_startup", "lifecycle", {
        device_id: this.deviceId,
        timestamp: new Date().toISOString(),
      });
    } catch (e) {
      console.error("Error initializing analytics:", e);
      // Don't block app startup if analytics fails
      this.isInitialized = true;
    }
  }

  /**
   * Reset only in-memory state (for initialization)
   * Preserves device ID in storage
   */
  private static _resetInMemoryState(): void {
    // Only reset in-memory state, don't clear storage
    this.userId = null;
    this.activityQueue = [];
    this.isInitialized = false;

    // Load user link status from storage if it exists
    if (typeof window !== "undefined") {
      try {
        const nyokoData = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        const isUserLinked = nyokoData[USER_LINKED_KEY];
        if (isUserLinked === true) {
          this.userId = nyokoData[USER_ID_KEY] || null;
        }
      } catch (e) {
        console.error("Error loading user state:", e);
      }
    }
  }

  /**
   * Reset analytics state completely (clears storage)
   * Use this only for explicit resets like logout
   */
  private static _resetAnalyticsState(): void {
    this.deviceId = null;
    this.userId = null;
    this.activityQueue = [];
    this.isInitialized = false;
    this.lastInitTime = 0;

    if (typeof window === "undefined") return;

    try {
      const nyokoData = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      delete nyokoData[DEVICE_ID_KEY];
      delete nyokoData[USER_ID_KEY];
      delete nyokoData[USER_LINKED_KEY];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nyokoData));
    } catch (e) {
      console.error("Error resetting analytics state:", e);
    }
  }

  /**
   * Load device ID from local storage
   */
  private static _loadDeviceId(): void {
    if (typeof window === "undefined") return;

    try {
      const nyokoData = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      this.deviceId = nyokoData[DEVICE_ID_KEY] || null;
    } catch (e) {
      console.error("Error loading device ID:", e);
    }
  }

  /**
   * Save device ID to local storage
   */
  private static _saveDeviceId(deviceId: string): void {
    if (typeof window === "undefined") return;

    try {
      const nyokoData = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      nyokoData[DEVICE_ID_KEY] = deviceId;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nyokoData));
      this.deviceId = deviceId;
    } catch (e) {
      console.error("Error saving device ID:", e);
    }
  }

  /**
   * Phase 1: Create Device Session with UUID
   */
  private static async _createDeviceSession(): Promise<void> {
    try {
      // Device ID should already be loaded, but check if it exists
      if (this.deviceId) {
        console.log("Analytics: Using existing device ID:", this.deviceId);
        return;
      }

      // Safety check: try loading from storage if not already loaded
      if (!this.deviceId) {
        this._loadDeviceId();
        if (this.deviceId) {
          console.log(
            "Analytics: Using existing device ID from storage:",
            this.deviceId
          );
          return;
        }
      }

      // Generate UUID
      const uuid = crypto.randomUUID();

      const requestBody = {
        user_agent:
          typeof navigator !== "undefined" ? navigator.userAgent : "Web",
        ip_address: "0.0.0.0",
        country: "US",
        city: "Unknown",
        device_uuid: uuid,
      };

      const response = await fetch(
        `${envConsts.BASE_URL}${envConsts.API_VERSION}/analytics/device-sessions/create_session/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (response.status === 200 || response.status === 201) {
        const data = await response.json();
        this._saveDeviceId(data.device_id);
        console.log(
          "Analytics: Device session created with ID:",
          this.deviceId
        );
      } else {
        console.error(
          "Device session creation failed, status:",
          response.status
        );
      }
    } catch (e) {
      console.error("Error creating device session:", e);
    }
  }

  /**
   * Check if user is logged in and link them to device session
   */
  private static async _checkAndLinkUser(): Promise<void> {
    try {
      if (typeof window === "undefined") return;

      const nyokoData = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const isUserLinked = nyokoData[USER_LINKED_KEY];

      if (isUserLinked === true) {
        this.userId = nyokoData[USER_ID_KEY] || null;
        return;
      }

      const userId = AuthTokenService.getId();
      if (userId && this.deviceId) {
        await this._linkUserToDevice(userId);
      }
    } catch (e) {
      console.error("Error checking and linking user:", e);
    }
  }

  /**
   * Link user to device session (internal method)
   */
  private static async _linkUserToDevice(userId: string): Promise<void> {
    try {
      if (!this.deviceId) {
        console.error("Cannot link user: device ID is null");
        return;
      }

      const response = await fetch(
        `${envConsts.BASE_URL}${envConsts.API_VERSION}/analytics/device-sessions/${this.deviceId}/link_user/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ user_id: userId }),
        }
      );

      if (response.status === 200 || response.status === 201) {
        this.userId = userId;
        if (typeof window !== "undefined") {
          try {
            const nyokoData = JSON.parse(
              localStorage.getItem(STORAGE_KEY) || "{}"
            );
            nyokoData[USER_ID_KEY] = this.userId;
            nyokoData[USER_LINKED_KEY] = true;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(nyokoData));
          } catch (e) {
            console.error("Error saving user link:", e);
          }
        }

        this.trackSystemEvent("user_linked", "authentication", {
          user_id: userId,
          device_id: this.deviceId,
          timestamp: new Date().toISOString(),
        });
      } else {
        const errorBody = await response.text();
        console.error("Error linking user:", errorBody);
      }
    } catch (e) {
      console.error("Error linking user:", e);
    }
  }

  /**
   * Helper function to validate and format URL (must be valid URL format)
   */
  private static _validateUrl(url?: string | null): string | null {
    if (!url) return null;

    const trimmedUrl = url.trim();
    if (trimmedUrl.length === 0) return null;

    // Only accept valid URLs (must start with http:// or https://)
    if (trimmedUrl.startsWith("http://") || trimmedUrl.startsWith("https://")) {
      return trimmedUrl;
    }

    // For route paths like "/home", omit pageUrl to avoid validation errors
    return null;
  }

  /**
   * Comprehensive validation and sanitization of a single activity
   * Returns null if activity is invalid and should be skipped
   */
  private static _validateAndFormatActivity({
    actionName,
    eventType,
    actionCategory,
    pageUrl,
    pageTitle,
    referrerUrl,
    actionDescription,
    duration,
    screenResolution,
    browser,
    os,
    metadata,
    userId,
  }: {
    actionName: string;
    eventType: string;
    actionCategory: string;
    pageUrl?: string;
    pageTitle?: string;
    referrerUrl?: string;
    actionDescription?: string;
    duration?: number;
    screenResolution?: string;
    browser?: string;
    os?: string;
    metadata?: Record<string, unknown>;
    userId?: string | null;
  }): Activity | null {
    try {
      // Validate and format event_type (required)
      const validatedEventType = VALID_EVENT_TYPES.includes(
        eventType as EventType
      )
        ? (eventType as EventType)
        : "user_action";

      // Validate and format action_category (optional, defaults to "other")
      const validatedActionCategory = VALID_ACTION_CATEGORIES.includes(
        actionCategory as ActionCategory
      )
        ? (actionCategory as ActionCategory)
        : "other";

      // Validate and format action_name (required, max 255 chars)
      let validatedActionName = actionName.trim();
      if (validatedActionName.length === 0) {
        console.warn("Analytics: action_name is empty, skipping activity");
        return null;
      }
      if (validatedActionName.length > 255) {
        validatedActionName = validatedActionName.substring(0, 255);
        console.warn("Analytics: action_name truncated to 255 characters");
      }

      // Validate and format page_url (optional, must be valid URL or null)
      const validatedPageUrl = this._validateUrl(pageUrl);

      // Validate and format referrer_url (optional, must be valid URL or null)
      const validatedReferrerUrl = this._validateUrl(referrerUrl);

      // Validate and format page_title (optional, max 255 chars)
      let validatedPageTitle: string | undefined;
      if (pageTitle && pageTitle.trim().length > 0) {
        validatedPageTitle = pageTitle.trim();
        if (validatedPageTitle.length > 255) {
          validatedPageTitle = validatedPageTitle.substring(0, 255);
          console.warn("Analytics: page_title truncated to 255 characters");
        }
      }

      // Validate and format action_description (optional)
      let validatedActionDescription: string | undefined;
      if (actionDescription && actionDescription.trim().length > 0) {
        validatedActionDescription = actionDescription.trim();
      }

      // Validate duration (optional, must be non-negative)
      let validatedDuration: number | undefined;
      if (duration !== undefined && duration !== null) {
        if (duration >= 0) {
          validatedDuration = duration;
        } else {
          console.warn("Analytics: duration is negative, omitting");
        }
      }

      // Validate and format screen_resolution (optional, max 50 chars)
      let validatedScreenResolution: string | undefined;
      if (screenResolution && screenResolution.trim().length > 0) {
        validatedScreenResolution = screenResolution.trim();
        if (validatedScreenResolution.length > 50) {
          validatedScreenResolution = validatedScreenResolution.substring(
            0,
            50
          );
          console.warn(
            "Analytics: screen_resolution truncated to 50 characters"
          );
        }
      }

      // Validate and format browser (optional, max 100 chars)
      let validatedBrowser: string | undefined;
      if (browser && browser.trim().length > 0) {
        validatedBrowser = browser.trim();
        if (validatedBrowser.length > 100) {
          validatedBrowser = validatedBrowser.substring(0, 100);
          console.warn("Analytics: browser truncated to 100 characters");
        }
      }

      // Validate and format os (optional, max 100 chars)
      let validatedOs: string | undefined;
      if (os && os.trim().length > 0) {
        validatedOs = os.trim();
        if (validatedOs.length > 100) {
          validatedOs = validatedOs.substring(0, 100);
          console.warn("Analytics: os truncated to 100 characters");
        }
      }

      // Validate metadata (optional, must be JSON-serializable)
      let validatedMetadata: Record<string, unknown> | undefined;
      if (metadata) {
        try {
          // Test if metadata is JSON-serializable
          JSON.stringify(metadata);
          validatedMetadata = metadata;
        } catch (e) {
          console.warn(
            "Analytics: metadata is not JSON-serializable, omitting:",
            e
          );
          validatedMetadata = undefined;
        }
      }

      // Validate user ID (optional, convert to number if provided)
      let validatedUserId: number | null = null;
      if (userId) {
        const parsedUserId = parseInt(userId, 10);
        if (!isNaN(parsedUserId)) {
          validatedUserId = parsedUserId;
        }
      }

      // Build the validated activity object
      const activity: Activity = {
        action_name: validatedActionName,
        event_type: validatedEventType,
        action_category: validatedActionCategory,
        user: validatedUserId,
        page_url: validatedPageUrl || null,
        page_title: validatedPageTitle || null,
        referrer_url: validatedReferrerUrl || null,
        action_description: validatedActionDescription || null,
        duration: validatedDuration !== undefined ? validatedDuration : null,
        screen_resolution: validatedScreenResolution || null,
        browser: validatedBrowser || null,
        os: validatedOs || null,
        metadata:
          validatedMetadata && Object.keys(validatedMetadata).length > 0
            ? validatedMetadata
            : {},
      };

      return activity;
    } catch (e) {
      console.error("Analytics: Error validating activity:", e);
      return null; // Skip invalid activity
    }
  }

  /**
   * Phase 2A: Single Activity Logging
   */
  static async logActivity({
    actionName,
    eventType,
    actionCategory,
    pageUrl,
    pageTitle,
    duration,
    screenResolution,
    browser,
    os,
    metadata,
  }: {
    actionName: string;
    eventType: string;
    actionCategory: string;
    pageUrl?: string;
    pageTitle?: string;
    duration?: number;
    screenResolution?: string;
    browser?: string;
    os?: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    if (!this.deviceId) {
      await this.initialize();
    }

    // Validate event type
    let validatedEventType = eventType;
    if (!VALID_EVENT_TYPES.includes(eventType as EventType)) {
      console.warn(
        `Invalid event type: ${eventType}. Using user_action instead.`
      );
      validatedEventType = "user_action";
    }

    // Validate action category
    let validatedActionCategory = actionCategory;
    if (!VALID_ACTION_CATEGORIES.includes(actionCategory as ActionCategory)) {
      console.warn(
        `Invalid action category: ${actionCategory}. Using other instead.`
      );
      validatedActionCategory = "other";
    }

    try {
      // Get current page URL and referrer for context
      const currentPageUrl =
        typeof window !== "undefined" ? window.location.href : undefined;
      const currentReferrerUrl =
        typeof document !== "undefined" && document.referrer
          ? document.referrer
          : undefined;

      // Validate and format the activity
      const validatedActivity = this._validateAndFormatActivity({
        actionName,
        eventType: validatedEventType,
        actionCategory: validatedActionCategory,
        pageUrl: pageUrl || currentPageUrl,
        pageTitle,
        referrerUrl: currentReferrerUrl,
        duration,
        screenResolution,
        browser,
        os,
        metadata,
        userId: this.userId,
      });

      if (!validatedActivity) {
        console.warn("Analytics: Activity validation failed, skipping");
        return;
      }

      const activityData: ActivityLog = {
        device_id: this.deviceId!,
        ...validatedActivity,
      };

      const response = await fetch(
        `${envConsts.BASE_URL}${envConsts.API_VERSION}/analytics/activity-logs/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(activityData),
        }
      );

      if (response.status !== 200 && response.status !== 201) {
        const errorBody = await response.text();
        console.error("Analytics: Error logging activity:", errorBody);
      }
    } catch (e) {
      console.error("Analytics: Error logging activity:", e);
    }
  }

  /**
   * Phase 2B: Queue Activity for Bulk Logging
   */
  static queueActivity({
    actionName,
    eventType,
    actionCategory,
    pageUrl,
    pageTitle,
    referrerUrl,
    actionDescription,
    duration,
    screenResolution,
    browser,
    os,
    metadata,
  }: {
    actionName: string;
    eventType: string;
    actionCategory: string;
    pageUrl?: string;
    pageTitle?: string;
    referrerUrl?: string;
    actionDescription?: string;
    duration?: number;
    screenResolution?: string;
    browser?: string;
    os?: string;
    metadata?: Record<string, unknown>;
  }): void {
    // Initialize if deviceId is null (fire and forget, but still queue the activity)
    if (!this.deviceId && !this.isInitialized) {
      this.initialize();
    }

    // Get current page URL and referrer for context if not provided
    const currentPageUrl =
      typeof window !== "undefined" && !pageUrl
        ? window.location.href
        : pageUrl;
    const currentReferrerUrl =
      typeof document !== "undefined" && document.referrer && !referrerUrl
        ? document.referrer
        : referrerUrl;

    // Validate and format the activity before queuing
    const validatedActivity = this._validateAndFormatActivity({
      actionName,
      eventType,
      actionCategory,
      pageUrl: currentPageUrl,
      pageTitle,
      referrerUrl: currentReferrerUrl,
      actionDescription,
      duration,
      screenResolution,
      browser,
      os,
      metadata,
      userId: this.userId,
    });

    // Skip invalid activities (fail-safe: don't queue invalid data)
    if (!validatedActivity) {
      console.warn("Analytics: Activity validation failed, not queuing");
      return;
    }

    // Add validated activity to queue
    this.activityQueue.push(validatedActivity);
    console.log(
      `Analytics: Activity queued. Queue size: ${this.activityQueue.length}`
    );

    // Clear any existing flush timeout
    if (this.flushTimeout) {
      clearTimeout(this.flushTimeout);
      this.flushTimeout = null;
    }

    // Send immediately if queue reaches 2 items
    if (this.activityQueue.length >= 2 && !this.isSending) {
      this._sendActivities();
    } else if (this.activityQueue.length === 1 && !this.isSending) {
      // Send single activity after a short delay to allow batching if more activities come in
      this.flushTimeout = setTimeout(() => {
        if (this.activityQueue.length > 0 && !this.isSending) {
          this.flushTimeout = null;
          this._sendActivities();
        }
      }, 1000); // 1 second delay to allow batching
    }
  }

  /**
   * Send activities immediately (prevents concurrent requests)
   * Fail-safe: validates each activity and filters invalid ones before sending
   */
  private static async _sendActivities(): Promise<void> {
    if (this.isSending) {
      console.log("Analytics: Already sending activities, skipping");
      return;
    }

    if (this.activityQueue.length === 0) {
      console.log("Analytics: Activity queue is empty, nothing to send");
      return;
    }

    if (!this.deviceId) {
      console.warn("Analytics: Device ID is null, cannot send activities");
      // Try to initialize if device ID is missing
      await this.initialize();
      if (!this.deviceId) {
        console.warn("Analytics: Still no device ID after initialization");
        return;
      }
    }

    this.isSending = true;

    try {
      // Take up to 2 activities from the queue
      const activitiesFromQueue = this.activityQueue.slice(0, 2);
      this.activityQueue = this.activityQueue.slice(2);

      // Fail-safe: Re-validate each activity before sending (double-check)
      const validActivities: Activity[] = [];

      for (let i = 0; i < activitiesFromQueue.length; i++) {
        const activity = activitiesFromQueue[i];
        try {
          // Validate required fields
          if (
            !activity.action_name ||
            activity.action_name.trim().length === 0
          ) {
            console.warn(
              `Analytics: Activity ${i} missing action_name, skipping`
            );
            continue;
          }

          if (!activity.event_type) {
            console.warn(
              `Analytics: Activity ${i} missing event_type, skipping`
            );
            continue;
          }

          if (!activity.action_category) {
            console.warn(
              `Analytics: Activity ${i} missing action_category, skipping`
            );
            continue;
          }

          // Validate JSON serializability
          JSON.stringify(activity);

          // Activity is valid
          validActivities.push(activity);
        } catch (e) {
          console.warn(
            `Analytics: Activity ${i} validation failed: ${e}, skipping`
          );
        }
      }

      if (validActivities.length === 0) {
        console.warn("Analytics: No valid activities to send after validation");
        this.isSending = false;
        // If there are more activities in queue, try sending them
        if (this.activityQueue.length > 0) {
          this._sendActivities();
        }
        return;
      }

      console.log(
        `Analytics: Sending ${validActivities.length} valid activities (queue remaining: ${this.activityQueue.length})`
      );

      try {
        const response = await fetch(
          `${envConsts.BASE_URL}${envConsts.API_VERSION}/analytics/activity-logs/bulk_log/`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              device_id: this.deviceId,
              logs: validActivities,
            }),
          }
        );

        if (response.status === 200 || response.status === 201) {
          console.log(
            `Analytics: ${validActivities.length} activities sent successfully`
          );

          // If there are more activities in queue, send them
          if (this.activityQueue.length > 0) {
            this.isSending = false;
            this._sendActivities(); // Recursively send remaining activities
          } else {
            // Clear timeout if queue is empty
            if (this.flushTimeout) {
              clearTimeout(this.flushTimeout);
              this.flushTimeout = null;
            }
          }
        } else {
          const errorBody = await response.text();
          console.error("Analytics: Error in bulk logging:", errorBody);
          // Fail-safe: Only put back valid activities (invalid ones are lost)
          this.activityQueue.unshift(...validActivities);
        }
      } catch (apiError) {
        console.error("Analytics: API error in bulk logging:", apiError);
        // Fail-safe: Only put back valid activities
        this.activityQueue.unshift(...validActivities);
      }
    } catch (e) {
      console.error("Analytics: Error in bulk logging:", e);
    } finally {
      this.isSending = false;
    }
  }

  /**
   * Phase 2B: Bulk Activity Logging (for manual flush)
   */
  static async flushActivities(): Promise<void> {
    await this._sendActivities();
  }

  /**
   * Phase 3: Link Device to User (public method for manual linking)
   */
  static async linkUser(userId: string): Promise<void> {
    if (!this.deviceId) {
      await this.initialize();
    }

    if (typeof window === "undefined") return;

    try {
      const nyokoData = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const isUserLinked = nyokoData[USER_LINKED_KEY];

      if (isUserLinked === true) {
        console.log("Analytics: User already linked");
        return;
      }

      await this._linkUserToDevice(userId);
    } catch (e) {
      console.error("Error in linkUser:", e);
    }
  }

  /**
   * Unlink user (for logout)
   */
  static unlinkUser(): void {
    this.userId = null;
    if (typeof window === "undefined") return;

    try {
      const nyokoData = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      delete nyokoData[USER_ID_KEY];
      delete nyokoData[USER_LINKED_KEY];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nyokoData));
    } catch (e) {
      console.error("Error unlinking user:", e);
    }
  }

  /**
   * Reset analytics completely (for app restart or manual reset)
   */
  static resetAnalytics(): void {
    // Track logout as system event before reset
    if (this.userId) {
      this.trackSystemEvent("user_logout", "authentication", {
        user_id: this.userId,
        device_id: this.deviceId,
        timestamp: new Date().toISOString(),
      });
    }

    this._resetAnalyticsState();
  }

  /**
   * Force flush any remaining activities (call before app closes)
   */
  static async forceFlush(): Promise<void> {
    if (this.activityQueue.length > 0) {
      await this._sendActivities();
    }
  }

  /**
   * Phase 4A: Create User Journey
   */
  static async createUserJourney({
    journeyName,
    journeyType,
  }: {
    journeyName: string;
    journeyType: string;
  }): Promise<string | null> {
    if (!this.deviceId) {
      await this.initialize();
    }

    try {
      const response = await fetch(
        `${envConsts.BASE_URL}${envConsts.API_VERSION}/analytics/user-journeys/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            device_session: this.deviceId,
            journey_name: journeyName,
            journey_type: journeyType,
          }),
        }
      );

      if (response.status === 200 || response.status === 201) {
        const data = await response.json();
        return data.journey_id;
      } else {
        const errorBody = await response.text();
        console.error("Error creating user journey:", errorBody);
        return null;
      }
    } catch (e) {
      console.error("Error creating user journey:", e);
      return null;
    }
  }

  /**
   * Phase 4B: Add Journey Step
   */
  static async addJourneyStep({
    journeyId,
    stepName,
    timestamp,
    data,
  }: {
    journeyId: string;
    stepName: string;
    timestamp: Date;
    data?: Record<string, unknown>;
  }): Promise<void> {
    try {
      const stepBody: {
        step_name: string;
        timestamp: string;
        data?: Record<string, unknown>;
      } = {
        step_name: stepName,
        timestamp: timestamp.toISOString(),
      };

      if (data) {
        stepBody.data = data;
      }

      const response = await fetch(
        `${envConsts.BASE_URL}${envConsts.API_VERSION}/analytics/user-journeys/${journeyId}/add_step/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ step: stepBody }),
        }
      );

      if (response.status !== 200 && response.status !== 201) {
        const errorBody = await response.text();
        console.error("Error adding journey step:", errorBody);
      }
    } catch (e) {
      console.error("Error adding journey step:", e);
    }
  }

  /**
   * Convenience methods for common tracking scenarios
   */
  static trackPageView(pageUrl: string, pageTitle: string): void {
    try {
      this.queueActivity({
        actionName: "page_view",
        eventType: "page_view",
        actionCategory: "navigation",
        pageUrl,
        pageTitle,
      });
    } catch (e) {
      console.error("Error tracking page view:", e);
    }
  }

  static trackButtonClick(
    buttonName: string,
    category: string,
    metadata?: Record<string, unknown>
  ): void {
    try {
      this.queueActivity({
        actionName: "button_click",
        eventType: "user_action",
        actionCategory: category as ActionCategory,
        metadata: {
          button_name: buttonName,
          ...metadata,
        },
      });
    } catch (e) {
      console.error("Error tracking button click:", e);
    }
  }

  static trackFormSubmit(
    formName: string,
    category: string,
    metadata?: Record<string, unknown>
  ): void {
    try {
      this.queueActivity({
        actionName: "form_submit",
        eventType: "user_action",
        actionCategory: category as ActionCategory,
        metadata: {
          form_name: formName,
          ...metadata,
        },
      });
    } catch (e) {
      console.error("Error tracking form submit:", e);
    }
  }

  static trackCustomEvent(
    eventName: string,
    category: string,
    metadata?: Record<string, unknown>
  ): void {
    try {
      this.queueActivity({
        actionName: eventName,
        eventType: "user_action",
        actionCategory: category as ActionCategory,
        metadata,
      });
    } catch (e) {
      console.error("Error tracking custom event:", e);
    }
  }

  /**
   * Get current device ID
   */
  static getDeviceId(): string | null {
    return this.deviceId;
  }

  /**
   * Get current user ID
   */
  static getUserId(): string | null {
    return this.userId;
  }

  /**
   * Force flush activities (useful for app lifecycle events)
   */
  static async forceFlushActivities(): Promise<void> {
    await this.flushActivities();
  }

  /**
   * Track system events (for app lifecycle, performance, etc.)
   */
  static trackSystemEvent(
    eventName: string,
    category: string,
    metadata?: Record<string, unknown>
  ): void {
    try {
      this.queueActivity({
        actionName: eventName,
        eventType: "system_event",
        actionCategory: category as ActionCategory,
        metadata,
      });
    } catch (e) {
      console.error("Error tracking system event:", e);
    }
  }

  /**
   * Track performance events
   */
  static trackPerformance(
    eventName: string,
    category: string,
    metadata?: Record<string, unknown>
  ): void {
    try {
      this.queueActivity({
        actionName: eventName,
        eventType: "performance",
        actionCategory: category as ActionCategory,
        metadata,
      });
    } catch (e) {
      console.error("Error tracking performance:", e);
    }
  }

  /**
   * Track error events
   */
  static trackError(
    eventName: string,
    category: string,
    metadata?: Record<string, unknown>
  ): void {
    try {
      this.queueActivity({
        actionName: eventName,
        eventType: "error",
        actionCategory: category as ActionCategory,
        metadata,
      });
    } catch (e) {
      console.error("Error tracking error event:", e);
    }
  }
}

export default AnalyticsService;
