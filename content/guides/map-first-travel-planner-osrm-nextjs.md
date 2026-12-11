---
title: "Designing a Map-First Travel Planner with Next.js, OSRM & Leaflet"
slug: "map-first-travel-planner-osrm-nextjs"
description: "Technical guide on snapping multi-stop waypoints to real road networks with OSRM and animating playback smoothly in React."
category: "Full Stack Architecture"
tags: ["Next.js", "TypeScript", "Leaflet", "OSRM", "Supabase"]
publishedAt: "2026-08-12"
updatedAt: "2026-08-12"
contentType: "Technical Guide"
status: "published"
---

## Why Map-First Beats Form-First

Traditional itinerary apps bury spatial context behind nested text forms. In **TripFlow AI**, the interactive map is the primary state surface—adding or reordering stops immediately updates road-snapped routes, distances, and per-stop weather.

## Core Technical Decisions

- **Real Road Routing via OSRM:** Instead of straight-line Haversine polylines, waypoints are routed through OSRM to return true road geometry, duration, and distance.
- **Persistent Trips with Supabase:** Authenticated user itineraries and ordered stops are stored in Supabase Postgres so plans survive reloads and devices.
- **Client-Only Map Boundary:** Leaflet depends on browser `window` globals; isolating map components behind client boundaries keeps Next.js SSR clean and fast.
