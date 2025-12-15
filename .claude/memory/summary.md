# Project Summary

## Project Overview
- Name: Kaset Hub
- Type: Agricultural Information Platform
- Tech Stack: Vite + React, Tailwind CSS, shadcn/ui, Supabase, React Router, React Query

## Completed Features
- Index - Hero, Features, Stats, CTA sections
- Weather - Real-time weather from Open-Meteo API + 7-day forecast (6 Thai provinces)
- Prices - Agricultural product prices with search/filters
- Products - ICP Ladda pest control products
- Auth - Login/Register with Supabase
- AI Chat page
- Rice Areas page
- Playwright E2E Testing - 124 tests, 100% passing

## Current State
All pages functional with complete E2E test coverage. Weather page integrated with live Open-Meteo API.

## Key Files
- `src/App.tsx` - Main router
- `src/pages/` - 7 pages (Index, Weather, Prices, Products, Auth, AIChat, RiceAreas)
- `src/components/` - Header, Hero, Features, Footer, UI components
- `src/services/weatherApi.ts` - Open-Meteo API integration
- `src/hooks/useWeather.ts` - React Query hook for weather data
- `src/types/weather.ts` - Weather TypeScript types
- `tests/` - 7 test files with 124 test cases
- `playwright.config.ts` - Test configuration

## Weather API Integration
- Uses Open-Meteo API (free, no API key required)
- 6 Thai locations: Bangkok, Chiang Mai, Nakhon Ratchasima, Khon Kaen, Surat Thani, Ubon Ratchathani
- Current weather: temperature, humidity, wind speed, precipitation
- 7-day forecast with Thai day names
- Auto-refresh every 30 minutes via React Query

## Important Notes
- Using Vite (not Next.js)
- Port 8080 for dev server
- Thai language UI labels
- Memory System is active

---
*Last updated: 2025-12-11*
