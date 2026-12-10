# AgroNexa AI

**Intelligent Agricultural Advisory & Crop Health Platform**  
*"Smarter Farming. Healthier Crops. Better Decisions."*

Inspired by the Smart India Hackathon agricultural problem statement **SIH25076**, **AgroNexa AI** is a full-stack, multimodal agricultural decision-support platform designed to help farmers diagnose crop diseases from photos, monitor real-time local microclimate conditions, evaluate weather-safe spray windows against verified PAU & CIB&RC guidance, and manage their farm plots in regional Indian languages.

---

## What Is AgroNexa AI?

Farmers frequently face delayed disease detection, unreliable or generic weather forecasts, high chemical drift/wash-off losses during spraying, and language barriers when accessing verified university agronomy guidelines.

**AgroNexa AI** brings these workflows into one clean, mobile-first web application:

- **AI Crop Disease Diagnosis (`POST /api/diagnosis`)** — Upload any crop leaf, stem, or fruit photo (JPG, PNG, WEBP) for multimodal AI analysis returning crop identification, detected condition, severity level, estimated yield impact, visual symptoms, immediate crop protection guide, and 4 structured action cards (*Cultural*, *Biological*, *Chemical — Safety First*, and *Monitoring*).
- **Weather-Aware Spray Advisory** — Combines live **Open-Meteo Geocoding & Forecast APIs** with a verified **PAU Package of Practices / CIB&RC / ICAR-IARI** evaluation engine. Evaluates sustained wind & gusts, wind direction, relative humidity & wet-bulb depression (Delta T), ambient temperature, product-specific rain-fast windows, and crop–product label restrictions. Never invents universal chemical thresholds and never auto-recommends pesticide dosages (returns *Insufficient data.* whenever verified product/crop thresholds are missing).
- **Live Weather & Microclimate Intelligence** — Uses browser **GPS Geolocation** + reverse geocoding + **Open-Meteo Live Weather API** (plus city search & Indian agricultural belt presets) to show real-time temperature, feels-like temperature, humidity, wind velocity/direction, barometric pressure, Delta T, a 7-day agricultural forecast, and live ICAR-calibrated risk cards (*Fungal Disease Risk*, *Spray Suitability*, *Rain & Wash-Off Risk*, and *Crop Heat Stress*).
- **Multilingual Agricultural Assistant & Voice Mode** — Text and voice-enabled advisory interface supporting 12 Indian languages (*English, Hindi, Punjabi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Odia*) with verified RAG-style ICAR/PAU source citations.
- **Farm, Crop & Advisory History Management** — Track cultivated plots, crop varieties, growth stages, health statuses, advisory history logs, and escalate complex field issues to KVK / PAU agricultural experts.

---

## How Does It Work?

### 1. Full-Stack Architecture
```text
┌──────────────────────────────────────────────────────────────────────┐
│                  React 19 + TypeScript + Tailwind v4                 │
│  Farmer Dashboard │ AI Diagnosis │ Live Weather │ Spray Advisory     │
│  AI Assistant     │ Voice Mode   │ My Crops     │ Expert Escalation  │
└───────────────┬───────────────────────────────┬──────────────────────┘
                │ /api/diagnosis (JSON)         │ Direct HTTPS APIs
                ▼                               ▼
┌───────────────────────────────┐  ┌───────────────────────────────────┐
│   Express 4 + Vite Server     │  │   Open-Meteo Geocoding & Forecast │
│   (server.ts, Port 3000)      │  │   BigDataCloud Reverse Geocoding  │
│   └─ @google/genai SDK        │  │   Browser Geolocation (GPS)       │
│      Structured JSON Schema   │  └───────────────────────────────────┘
└───────────────────────────────┘
```

### 2. End-to-End Workflows
1. **Crop Diagnosis Pipeline**:
   - User uploads a crop photo in `CropDiagnosis.tsx` (converted to base64 with MIME validation for `image/jpeg`, `image/png`, `image/webp`).
   - Frontend posts `{ imageBase64, mimeType, cropHint, language, location }` to `/api/diagnosis` on `server.ts`.
   - The server invokes the Google GenAI SDK (`@google/genai`) with a strict JSON response schema (`DIAGNOSIS_RESPONSE_SCHEMA`) and ICAR/PAU agronomy system instructions.
   - Structured results render immediately in the UI and are saved to the farmer's advisory history.
2. **Weather-Aware Spray Advisory Pipeline**:
   - User configures Target Crop, Farm Location, Chemical/Product, and Target Pest and clicks **Evaluate Current Conditions**.
   - `runLiveSprayEvaluation()` validates required inputs → geocodes the location via **Open-Meteo Geocoding API** (`src/services/geocodingService.ts`) → retrieves live current weather and 12-hour hourly forecast via **Open-Meteo Forecast API** (`src/services/weatherService.ts`) → computes **Delta T** using Stull's psychrometric formula.
   - `evaluateSprayConditions()` (`src/services/sprayEvaluationService.ts`) checks 6 individual factors against verified PAU / CIB&RC crop–product profiles and outputs one of 4 strict outcomes: `Conditions may be suitable.`, `Review required.`, `Conditions are unsuitable.`, or `Insufficient data.`, accompanied by an expandable **Why this decision?** breakdown.
3. **Live Weather & Current Location Pipeline**:
   - `WeatherView.tsx` and `FarmerDashboard.tsx` request browser GPS coordinates (`navigator.geolocation`), resolve the city/state via reverse geocoding, and fetch live current readings + 7-day daily/hourly forecasts from Open-Meteo.
   - `calculateAgriRisks()` dynamically computes fungal spore pressure, spray suitability, rain wash-off risk, and crop heat stress from live readings.

---

## Tech Stack

### Frontend
- **React 19** & **TypeScript**
- **Vite 8** (build tool & dev middleware)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** (icons)
- **Motion** (`motion` / Framer Motion animations)

### Backend & AI
- **Node.js** & **Express 4** (`server.ts`, executed via `tsx`)
- **Google GenAI SDK** (`@google/genai`) — server-side multimodal crop image diagnosis with strict JSON schema output
- **dotenv** for environment configuration

### Live External APIs (Keyless / Open Data)
- **Open-Meteo Forecast API** — real-time temperature, humidity, wind speed/gusts/direction, precipitation, surface pressure, and 7-day/hourly forecasts
- **Open-Meteo Geocoding API** — converts village/town/district names into coordinates
- **BigDataCloud Client Reverse Geocoding API** — converts browser GPS coordinates into readable locality & state labels
- **Browser Geolocation API** — detects user's current field location

---

## Project Structure

```text
agronexa-ai/
├── server.ts                          # Express + Vite server & POST /api/diagnosis endpoint
├── index.html                         # HTML entry point & OpenGraph metadata
├── metadata.json                      # App metadata & browser permissions (mic, camera, geolocation)
├── package.json                       # Scripts & dependencies
├── vite.config.ts                     # Vite + React + Tailwind configuration
├── .env.example                       # Required environment variables template
├── public/                            # Static assets
└── src/
    ├── App.tsx                        # Main SPA router & layout shell
    ├── main.tsx                       # React root bootstrap
    ├── index.css                      # Tailwind CSS v4 entry
    ├── types/
    │   └── index.ts                   # Shared TypeScript interfaces (Weather, Spray, Diagnosis, Crops, RAG)
    ├── context/
    │   ├── AuthContext.tsx            # Farmer/expert session state
    │   ├── LanguageContext.tsx        # 12 Indian languages translation context
    │   └── ToastContext.tsx           # Notification toast system
    ├── services/
    │   ├── diagnosisService.ts        # Client wrapper for POST /api/diagnosis
    │   ├── geocodingService.ts        # Open-Meteo Geocoding client + Indian qualifier ranking
    │   ├── weatherService.ts          # Open-Meteo Live Weather, GPS detection, Delta T & risk models
    │   ├── sprayEvaluationService.ts  # Verified PAU/CIB&RC crop-product spray evaluation engine
    │   ├── sprayService.ts            # Spray service barrel export
    │   ├── aiService.ts               # Multilingual assistant service
    │   ├── ragService.ts              # Verified ICAR/PAU knowledge reference service
    │   ├── cropService.ts             # Cultivated crop records
    │   ├── farmService.ts             # Farm plot records
    │   ├── expertService.ts           # Expert escalation tickets
    │   └── historyService.ts          # Advisory history tracking
    └── components/
        ├── dashboard/                 # FarmerDashboard (live weather + crops + advisories)
        ├── weather/                   # WeatherView (live GPS weather + 7-day forecast + risks)
        ├── spray/                     # SprayAdvisory (live Open-Meteo + PAU/CIB&RC evaluator)
        ├── diagnosis/                 # CropDiagnosis (AI crop image analyzer)
        ├── assistant/                 # AgriculturalAssistant & voice workflow
        ├── crops/                     # MyCropsView
        ├── farm/                      # FarmManagementView
        ├── expert/                    # ExpertConsultationView
        ├── history/                   # Advisory history log view
        ├── landing/                   # Product landing page
        ├── profile/                   # User profile & settings
        ├── admin/                     # Admin/knowledge overview
        ├── auth/                      # Login & role views
        ├── layout/                    # Navigation sidebar & topbar
        └── ui/                        # Reusable UI primitives
```

---

## Getting Started (Local Setup)

### Prerequisites
- **Node.js 20+**
- A **Gemini API Key** (for AI Crop Image Diagnosis)

### 1. Clone the Repository
```bash
git clone https://github.com/ASHISHKUMAR235711/agronexa-ai.git
cd agronexa-ai
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and add your Gemini API key:
```bash
cp .env.example .env
```
```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build & Type-Check for Production
```bash
npm run lint
npm run build
```

---

## Agricultural Safety Disclaimer

AgroNexa AI provides AI-assisted and weather-aware decision support for educational and advisory purposes only. It **never automatically recommends pesticide dosages**. Farmers and operators should always verify chemical usage, waiting periods (Pre-Harvest Interval), and local pest thresholds against official **CIB&RC registered product labels**, **PAU / ICAR Package of Practices**, and their nearest **Krishi Vigyan Kendra (KVK)** agricultural officer.
