declare module "bwip-js" {
  export function toSVG(opts: {
    bcid: string;
    text: string;
    scale?: number;
    height?: number;
    includetext?: boolean;
    textxalign?: string;
  }): string;
}
