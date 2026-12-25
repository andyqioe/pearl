/** scripts/bundle.ts writes this module from the guide folder. */
declare module "pearl:guide" {
  import type { ComponentType } from "react";

  export interface Lesson {
    /** The first paragraph of the README. */
    readonly summary: string;
    /** The source text of the example. */
    readonly code: string;
    readonly Example: ComponentType;
  }

  /** The key is the name of the component. */
  export const LESSONS: Readonly<Record<string, Lesson>>;
}
