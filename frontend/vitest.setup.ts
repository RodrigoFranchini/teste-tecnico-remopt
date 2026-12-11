import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Each test starts with an empty screen and an empty localStorage.
afterEach(() => {
  cleanup();
  window.localStorage.clear();
});
