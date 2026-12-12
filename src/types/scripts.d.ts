declare module "*live-dummy.mjs" {
  export function parseArgs(argv: string[]): Record<string, any>;
  export function pickTarget(
    targets: Array<Record<string, any>> | undefined,
    urlPattern: string
  ): Record<string, any> | null;
  export function buildInjectionPlan(withPilot: boolean): Array<Record<string, any>>;
  export function summarizeReport(report: any): {
    pass: number;
    warn: number;
    fail: number;
    skip: number;
    total: number;
  };
}
