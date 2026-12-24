declare module "*live-dummy.mjs" {
  export function parseArgs(argv: string[]): Record<string, any>;
  export function filterIds(ids: string[], only: string | null, skip: string | null, what?: string): string[];
  export function pickTarget(
    targets: Array<Record<string, any>> | undefined,
    urlPattern: string
  ): Record<string, any> | null;
  export function buildInjectionPlan(options: {
    withPilot?: boolean;
    injectExtension?: boolean;
  }): Array<Record<string, any>>;
  export function findBrowserPath(deps: {
    platform: string;
    env: Record<string, string | undefined>;
    existsSync: (path: string) => boolean;
  }): string | null;
  export function summarizeReport(report: any): {
    pass: number;
    warn: number;
    fail: number;
    skip: number;
    total: number;
  };
}
