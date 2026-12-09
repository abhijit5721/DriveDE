// webpack (used by Remotion) require.context, typed on top of @types/node's NodeJS.Require
declare namespace NodeJS {
  interface Require {
    context(directory: string, useSubdirectories: boolean, regExp: RegExp): {
      keys(): string[];
      (id: string): unknown;
    };
  }
}
