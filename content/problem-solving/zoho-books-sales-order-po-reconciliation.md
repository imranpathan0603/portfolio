---
title: "Preventing Over-Ordering in Zoho Books: Sales Order to Purchase Order Quantity Reconciliation"
slug: "zoho-books-sales-order-po-reconciliation"
description: "How I designed a Zoho Books widget that enforces strict remaining-quantity validation across partial and multi-vendor Purchase Orders."
category: "Business Automation"
tags: ["Zoho Books", "JavaScript", "Validation", "ERP Workflows"]
publishedAt: "2026-11-26"
updatedAt: "2026-11-26"
contentType: "Problem Solving"
status: "published"
---

## The Real-World Business Problem

When converting a **Sales Order (SO)** into **Purchase Orders (POs)** inside Zoho Books, a single Sales Order often needs to be split across multiple vendors or fulfilled in partial batches. Without cross-document quantity reconciliation, operators can accidentally order **more units across multiple POs than the customer originally ordered**, leading to dead stock and accounting mismatches.

## Engineering Approach

Instead of relying on manual spreadsheet checks, the widget (`Sales-order-to-purchase-order-conversion-extention`) computes remaining purchasable quantity directly from Zoho Books records at two checkpoints:

1. **Initial Load Calculation:** Fetch the Sales Order line items and all linked Purchase Orders, aggregate already-purchased quantities per item, and compute `remainingQty = orderedQty - sum(purchasedQty)`.
2. **Pre-Submission Re-Validation:** Re-verify the latest PO totals right before creating a new Purchase Order to guard against stale UI state when multiple users edit orders concurrently.

## Quantity Guard Formula

```ts
export function computeRemainingQuantity(
  salesOrderQty: number,
  linkedPurchaseOrderQtys: number[]
): number {
  const alreadyPurchased = linkedPurchaseOrderQtys.reduce(
    (sum, qty) => sum + Math.max(0, qty),
    0
  );
  return Math.max(0, salesOrderQty - alreadyPurchased);
}
```

## Key Lessons

- **Never validate only at UI load time:** Concurrent ERP workflows require a final pre-submit check.
- **Keep business rules transparent:** Showing ordered vs. already-purchased vs. remaining columns side by side reduces user confusion and support tickets.
