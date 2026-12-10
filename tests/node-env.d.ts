declare module "jsdom" {
  export class JSDOM {
    constructor(html?: string, options?: { url?: string; runScripts?: "dangerously" | "outside-only" });
    window: Window & { eval: (code: string) => unknown };
  }
}

declare module "node:fs" {
  export function existsSync(path: string): boolean;
  export function readFileSync(path: string, encoding: "utf-8"): string;
  export function readFileSync(path: string): Uint8Array;
  export function readdirSync(path: string): string[];
  const fsDefault: {
    existsSync: typeof existsSync;
    readFileSync: typeof readFileSync;
    readdirSync: typeof readdirSync;
  };
  export default fsDefault;
}

declare module "node:path" {
  export function resolve(...paths: string[]): string;
  const pathDefault: {
    resolve: typeof resolve;
  };
  export default pathDefault;
}

declare const process: {
  cwd(): string;
};
