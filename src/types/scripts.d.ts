/**
 * Ambient module declarations for the live-dummy harness scripts
 * (scripts/geofs-live-dummy.mjs). Typed against the real implementations so
 * the .mjs imports resolve without `any`.
 */

/** A Chrome DevTools Protocol target page (subset used by pickTarget). */
interface CDPTarget {
  type?: string;
  url?: string;
  webSocketDebuggerUrl?: string;
  [key: string]: unknown;
}

/** One entry in an injection plan. */
interface InjectionPlanEntry {
  name: string;
  source: string;
  path?: string;
}

/** A single test/scenario result row in a live report. */
interface ReportResultRow {
  status?: "pass" | "warn" | "fail" | "skip";
  [key: string]: unknown;
}

/** A live-dummy report (module-tests or pilot-scenario shaped). */
interface LiveReport {
  results?: ReportResultRow[];
  scenarios?: ReportResultRow[];
  [key: string]: unknown;
}

/** Parsed command-line options returned by parseArgs. */
interface LiveDummyArgs {
  attach: string;
  url: string;
  open: string | null;
  launch: string | null;
  forceExtension: boolean;
  mock: boolean;
  serveOnly: boolean;
  withPilot: boolean;
  withMatrix?: boolean;
  out: string | null;
  timeout: number;
  dryRun: boolean;
  screenshot: boolean;
  headed: boolean;
  sound: boolean;
  verbose?: boolean;
  [key: string]: unknown;
}

declare module "*live-dummy.mjs" {
  export function parseArgs(argv: string[]): LiveDummyArgs;
  export function filterIds(ids: string[], only: string | null, skip: string | null, what?: string): string[];
  export function pickTarget(
    targets: CDPTarget[] | undefined,
    urlPattern: string
  ): CDPTarget | null;
  export function buildInjectionPlan(options: {
    withPilot?: boolean;
    withMatrix?: boolean;
    injectExtension?: boolean;
  }): InjectionPlanEntry[];
  export function findBrowserPath(deps: {
    platform: string;
    env: Record<string, string | undefined>;
    existsSync: (path: string) => boolean;
  }): string | null;
  export function summarizeReport(report: LiveReport | null): {
    pass: number;
    warn: number;
    fail: number;
    skip: number;
    total: number;
  };
  /** CDP Network.setBlockedURLs glob patterns blocking ad networks. */
  export const AD_BLOCK_URLS: string[];
  /** In-page ad-blocker script (purges ad DOM, watches for late ads). */
  export const AD_BLOCK: string;
}
