import type * as pearl from "../src/index";

declare global {
  interface Window {
    Pearl: typeof pearl;
    React: typeof import("react");
    ReactDOM: typeof import("react-dom/client");
  }
}
