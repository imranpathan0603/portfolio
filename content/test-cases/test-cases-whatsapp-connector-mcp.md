---
title: "Test Strategy & Edge Cases: WhatsApp Connector & MCP Bridge"
slug: "test-cases-whatsapp-connector-mcp"
description: "Verification scenarios covering Baileys WebSocket reconnection, duplicate message deduplication, and MCP JSON-RPC 2.0 tool boundaries."
category: "Quality & Testing"
tags: ["Node.js", "Express", "Baileys", "MCP", "Test Cases"]
publishedAt: "2026-11-21"
updatedAt: "2026-11-21"
contentType: "Test Case"
status: "published"
---

## Scope of Verification

This test matrix outlines critical reliability and security checks for a Node.js + Baileys + MCP WhatsApp bridge (`Whatsapp-Connector`).

## Test Case Matrix

| ID | Scenario | Input / Condition | Expected Behavior |
|---|---|---|---|
| `TC-01` | WebSocket Drop Recovery | Network disconnect during active session | Client triggers controlled reconnect without duplicating message archive entries |
| `TC-02` | Idempotent Message Archiving | Same WhatsApp `message.id` delivered twice on reconnect | Store checks unique message key and skips duplicate insert |
| `TC-03` | Malformed MCP JSON-RPC Payload | Missing `jsonrpc: "2.0"` or unknown `method` | Returns standard JSON-RPC `-32600` / `-32601` error without crashing Express |
| `TC-04` | AI Copilot Timeout / Rate Limit | Gemini API returns `429` or times out | Returns graceful fallback response and logs error cleanly |
| `TC-05` | Unauthorized Bridge Access | Request missing valid auth header / token | Rejects with `401 Unauthorized` before touching session state |

## Edge-Case Principle

Real-time messaging bridges fail most often during **reconnection storms** and **partial downstream AI failures**. Designing idempotent storage and explicit error envelopes prevents silent corruption.
