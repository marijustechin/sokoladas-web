declare module "bwip-js" {
  interface ToSvgOptions {
    bcid: string;
    text: string;
    scale?: number;
    height?: number;
    includetext?: boolean;
    textxalign?: string;
    textsize?: number;
    backgroundcolor?: string;
    [key: string]: unknown;
  }

  const bwipjs: {
    toSVG(options: ToSvgOptions): string;
  };

  export default bwipjs;
}
