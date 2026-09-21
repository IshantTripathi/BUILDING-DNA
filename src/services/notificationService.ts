import type { NoticeRecord } from '../types/notice';

export interface EmailNotificationPayload {
  recipientEmail: string;
  recipientName: string;
  subject: string;
  notice: NoticeRecord;
}

export const notificationService = {
  /**
   * Dispatch an in-app system notification when a notice is created or updated
   */
  dispatchInApp(notice: NoticeRecord): void {
    // In-app notifications are persisted and rendered via noticeService and topbar bell
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(`Building DNA: ${notice.title}`, {
          body: `${notice.buildingId} (${notice.buildingName}): ${notice.description}`,
          icon: '/favicon.ico'
        });
      } catch {
        // Ignore desktop notification failure in sandboxed or unsupported environments
      }
    }
  },

  /**
   * FUTURE CLOUD EMAIL INTEGRATION POINT
   * 
   * In a production environment with backend microservices or Supabase Edge Functions,
   * this method invokes a secured Edge Function endpoint (e.g. `/functions/v1/send-notice-email`)
   * which integrates with transactional providers like Resend, SendGrid, or AWS SES.
   * 
   * NOTE: We deliberately do NOT expose third-party email API credentials in client-side code.
   */
  async queueEmailNotification(payload: EmailNotificationPayload): Promise<{ success: boolean; queued: boolean; message: string }> {
    console.info('[notificationService] Email notification queued for delivery:', {
      to: payload.recipientEmail,
      subject: payload.subject,
      noticeId: payload.notice.id,
      timestamp: new Date().toISOString()
    });

    // Simulated asynchronous queueing
    return {
      success: true,
      queued: true,
      message: `Notification queued for ${payload.recipientEmail}. Edge function dispatch pending.`
    };
  }
};
