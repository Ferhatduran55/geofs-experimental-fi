import { toast } from "solid-sonner";
import Logger from "./Logger";

const log = Logger.create("Notify");

/**
 * Quiet mode: notification messages are still logged to the console (the test
 * harness captures them) but no toast DOM is created. Toast animations force
 * continuous repaints of the full-screen canvas, which can starve the page on
 * software-GL test runners. Enabled by setting `window.__efiQuietUI = true`.
 */
function quiet(): boolean {
  return (globalThis as any).__efiQuietUI === true;
}

export type NotificationType = "success" | "error" | "info" | "warning";

export class Notify {
  static success(message: string, title?: string): void {
    log.info(`[SUCCESS] ${title ? title + ": " : ""}${message.replace(/<[^>]*>?/gm, "")}`);
    if (quiet()) return;
    toast.success(title || "Success", {
      description: message,
    });
  }

  static error(message: string, title?: string): void {
    log.error(`[ERROR] ${title ? title + ": " : ""}${message.replace(/<[^>]*>?/gm, "")}`);
    if (quiet()) return;
    toast.error(title || "Error", {
      description: message,
    });
  }

  static info(message: string, title?: string): void {
    log.info(`[INFO] ${title ? title + ": " : ""}${message.replace(/<[^>]*>?/gm, "")}`);
    if (quiet()) return;
    toast.info(title || "Info", {
      description: message,
    });
  }

  static warning(message: string, title?: string): void {
    log.warn(`[WARNING] ${title ? title + ": " : ""}${message.replace(/<[^>]*>?/gm, "")}`);
    if (quiet()) return;
    toast.warning(title || "Warning", {
      description: message,
    });
  }

  static successNow(message: string): void {
    this.success(message);
  }

  static errorNow(message: string): void {
    this.error(message);
  }

  static infoNow(message: string): void {
    this.info(message);
  }

  static warningNow(message: string): void {
    this.warning(message);
  }

  static promise<T>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: (data: T) => string;
      error: (err: any) => string;
    }
  ): Promise<T> {
    if (quiet()) return promise;
    return toast.promise(promise, messages) as unknown as Promise<T>;
  }
}

export default Notify;
