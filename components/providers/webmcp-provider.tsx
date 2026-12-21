"use client";

import { useEffect } from "react";

interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (input: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface ModelContextApi {
  registerTool?: (tool: WebMcpToolDefinition) => void | Promise<void>;
}

declare global {
  interface Navigator {
    modelContext?: ModelContextApi;
  }
}

const REGISTERED_FLAG = "__kalaQilaWebMcpRegistered";

/**
 * Exposes read-only Kala Qila storefront tools to in-browser AI agents via WebMCP
 * (`navigator.modelContext.registerTool`) when the API is available.
 * Zero runtime overhead for standard browsers.
 */
export function WebMcpProvider() {
  useEffect(() => {
    if (typeof window === "undefined" || typeof navigator === "undefined") return;
    const modelContext = navigator.modelContext;
    if (!modelContext || typeof modelContext.registerTool !== "function") return;

    const win = window as unknown as Record<string, unknown>;
    if (win[REGISTERED_FLAG]) return;
    win[REGISTERED_FLAG] = true;

    const tools: WebMcpToolDefinition[] = [
      {
        name: "search_kala_qila_catalog",
        description:
          "Search Kala Qila clothing, handloom textiles, ethnic & contemporary fashion, and B2B wholesale apparel.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Search term such as kurta, saree, silk, block print, or B2B lot.",
            },
          },
          required: ["query"],
        },
        execute: async (input) => {
          const query = typeof input?.query === "string" ? input.query.trim() : "";
          const res = await fetch(
            `/api/search/products?q=${encodeURIComponent(query)}`,
            { headers: { Accept: "application/json" } },
          );
          if (!res.ok) {
            return { error: "Unable to search catalog right now." };
          }
          return res.json();
        },
      },
      {
        name: "get_kala_qila_categories",
        description: "List active Kala Qila product categories and subcategories.",
        inputSchema: {
          type: "object",
          properties: {},
        },
        execute: async () => {
          const res = await fetch("/api/categories", {
            headers: { Accept: "application/json" },
          });
          if (!res.ok) {
            return { error: "Unable to load categories right now." };
          }
          return res.json();
        },
      },
      {
        name: "get_kala_qila_store_info",
        description:
          "Get Kala Qila contact details, Jaipur address, shipping rules, and official social links.",
        inputSchema: {
          type: "object",
          properties: {},
        },
        execute: async () => {
          const res = await fetch("/api/settings", {
            headers: { Accept: "application/json" },
          });
          if (!res.ok) {
            return { error: "Unable to load store information right now." };
          }
          return res.json();
        },
      },
    ];

    for (const tool of tools) {
      try {
        void modelContext.registerTool(tool);
      } catch {
        // Ignore duplicate registration or browser-specific errors gracefully.
      }
    }
  }, []);

  return null;
}
