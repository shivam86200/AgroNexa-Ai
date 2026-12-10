import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';

const OUTPUT_DIR = path.resolve(process.cwd(), 'public');
const OUTPUT_PATH = path.join(OUTPUT_DIR, 'AgroNexa_AI_Study_Material.pdf');

const COLORS = {
  deepEmerald: '#064E3B',
  emerald: '#047857',
  accentEmerald: '#10B981',
  emeraldLight: '#ECFDF5',
  emeraldBorder: '#A7F3D0',
  amberBg: '#FFFBEB',
  amberBorder: '#F59E0B',
  amberText: '#78350F',
  stone900: '#1C1917',
  stone700: '#44403C',
  stone500: '#78716C',
  stone200: '#E7E5E4',
  stone100: '#F5F5F4',
  white: '#FFFFFF',
};

const PAGE_MARGIN = 48;
const CONTENT_WIDTH = 595.28 - PAGE_MARGIN * 2; // A4 width (595.28 pt) - margins

function generatePdf(): Promise<void> {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });

    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 54, bottom: 54, left: PAGE_MARGIN, right: PAGE_MARGIN },
      bufferPages: true,
      info: {
        Title: 'AgroNexa AI — Complete Technical Study Material & Data Flow Guide',
        Author: 'Shivam Kumar Singh',
        Subject: 'SIH25076 Intelligent Agricultural Advisory & Crop Health Platform',
        Keywords: 'AgroNexa AI, Open-Meteo, Gemini AI, PAU, CIB&RC, React, Express, Viva Study Guide',
      },
    });

    const stream = fs.createWriteStream(OUTPUT_PATH);
    doc.pipe(stream);

    const pageBottom = () => doc.page.height - doc.page.margins.bottom - 18;

    const ensureSpace = (neededHeight: number) => {
      if (doc.y + neededHeight > pageBottom()) {
        doc.addPage();
      }
    };

    const addChapterHeader = (chapterNum: string, title: string, subtitle?: string) => {
      ensureSpace(78);
      if (doc.y > doc.page.margins.top + 10) {
        doc.moveDown(0.7);
      }
      const startY = doc.y;
      doc
        .rect(PAGE_MARGIN, startY, 5, subtitle ? 36 : 24)
        .fill(COLORS.emerald);

      doc
        .fillColor(COLORS.emerald)
        .font('Helvetica-Bold')
        .fontSize(9)
        .text(`CHAPTER ${chapterNum}`, PAGE_MARGIN + 13, startY);

      doc
        .fillColor(COLORS.stone900)
        .font('Helvetica-Bold')
        .fontSize(15)
        .text(title, PAGE_MARGIN + 13, startY + 11, { width: CONTENT_WIDTH - 13 });

      if (subtitle) {
        doc
          .fillColor(COLORS.stone500)
          .font('Helvetica')
          .fontSize(9.5)
          .text(subtitle, PAGE_MARGIN + 13, doc.y + 1, { width: CONTENT_WIDTH - 13 });
      }

      doc.moveDown(0.5);
      doc
        .moveTo(PAGE_MARGIN, doc.y)
        .lineTo(PAGE_MARGIN + CONTENT_WIDTH, doc.y)
        .strokeColor(COLORS.stone200)
        .lineWidth(1)
        .stroke();
      doc.moveDown(0.6);
    };

    const addSubHeading = (title: string) => {
      ensureSpace(72);
      doc.moveDown(0.35);
      doc
        .fillColor(COLORS.deepEmerald)
        .font('Helvetica-Bold')
        .fontSize(11.5)
        .text(title, PAGE_MARGIN, doc.y, { width: CONTENT_WIDTH });
      doc.moveDown(0.25);
    };

    const addParagraph = (text: string) => {
      doc.font('Helvetica').fontSize(9.8).fillColor(COLORS.stone700);
      const height = doc.heightOfString(text, { width: CONTENT_WIDTH, lineGap: 3 });
      ensureSpace(height + 8);
      doc.text(text, PAGE_MARGIN, doc.y, { width: CONTENT_WIDTH, lineGap: 3, align: 'left' });
      doc.moveDown(0.45);
    };

    const addBullets = (items: { bold?: string; text: string }[]) => {
      for (const item of items) {
        const fullStr = item.bold ? `${item.bold}: ${item.text}` : item.text;
        doc.font('Helvetica').fontSize(9.5);
        const h = doc.heightOfString(fullStr, { width: CONTENT_WIDTH - 16, lineGap: 2.5 });
        ensureSpace(h + 6);
        const y = doc.y;
        doc.circle(PAGE_MARGIN + 4.5, y + 5, 2.2).fill(COLORS.emerald);
        if (item.bold) {
          doc
            .fillColor(COLORS.stone900)
            .font('Helvetica-Bold')
            .fontSize(9.5)
            .text(`${item.bold}: `, PAGE_MARGIN + 14, y, {
              width: CONTENT_WIDTH - 14,
              lineGap: 2.5,
              continued: true,
            })
            .fillColor(COLORS.stone700)
            .font('Helvetica')
            .text(item.text, { width: CONTENT_WIDTH - 14, lineGap: 2.5 });
        } else {
          doc
            .fillColor(COLORS.stone700)
            .font('Helvetica')
            .fontSize(9.5)
            .text(item.text, PAGE_MARGIN + 14, y, { width: CONTENT_WIDTH - 14, lineGap: 2.5 });
        }
        doc.moveDown(0.3);
      }
      doc.moveDown(0.2);
    };

    const addCallout = (
      title: string,
      body: string,
      variant: 'emerald' | 'amber' = 'emerald'
    ) => {
      const bg = variant === 'emerald' ? COLORS.emeraldLight : COLORS.amberBg;
      const border = variant === 'emerald' ? COLORS.emerald : COLORS.amberBorder;
      const titleColor = variant === 'emerald' ? COLORS.deepEmerald : COLORS.amberText;
      const textColor = variant === 'emerald' ? COLORS.stone700 : COLORS.amberText;

      doc.font('Helvetica').fontSize(9.2);
      const bodyHeight = doc.heightOfString(body, { width: CONTENT_WIDTH - 28, lineGap: 2.5 });
      const boxHeight = bodyHeight + 30;
      ensureSpace(boxHeight + 10);

      const startY = doc.y;
      doc
        .roundedRect(PAGE_MARGIN, startY, CONTENT_WIDTH, boxHeight, 6)
        .fillAndStroke(bg, variant === 'emerald' ? COLORS.emeraldBorder : '#FDE68A');
      doc.rect(PAGE_MARGIN, startY, 4, boxHeight).fill(border);

      doc
        .fillColor(titleColor)
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .text(title, PAGE_MARGIN + 14, startY + 9, { width: CONTENT_WIDTH - 28 });

      doc
        .fillColor(textColor)
        .font('Helvetica')
        .fontSize(9.2)
        .text(body, PAGE_MARGIN + 14, startY + 23, {
          width: CONTENT_WIDTH - 28,
          lineGap: 2.5,
        });

      doc.y = startY + boxHeight + 10;
    };

    const addCodeBlock = (title: string, lines: string[]) => {
      const text = lines.join('\n');
      doc.font('Courier').fontSize(8.2);
      const textHeight = doc.heightOfString(text, { width: CONTENT_WIDTH - 24, lineGap: 2 });
      const boxHeight = textHeight + 30;
      ensureSpace(boxHeight + 10);

      const startY = doc.y;
      doc
        .roundedRect(PAGE_MARGIN, startY, CONTENT_WIDTH, boxHeight, 6)
        .fillAndStroke(COLORS.stone100, COLORS.stone200);

      doc
        .fillColor(COLORS.stone500)
        .font('Helvetica-Bold')
        .fontSize(8)
        .text(title.toUpperCase(), PAGE_MARGIN + 12, startY + 8);

      doc
        .fillColor(COLORS.stone900)
        .font('Courier')
        .fontSize(8.2)
        .text(text, PAGE_MARGIN + 12, startY + 21, {
          width: CONTENT_WIDTH - 24,
          lineGap: 2,
        });

      doc.y = startY + boxHeight + 10;
    };

    const addTable = (headers: string[], rows: string[][], colRatios: number[]) => {
      const colWidths = colRatios.map((r) => r * CONTENT_WIDTH);
      const cellPadX = 6;
      const cellPadY = 4.5;

      const drawHeaderRow = () => {
        ensureSpace(26);
        const startY = doc.y;
        const headerHeight = 20;
        doc.rect(PAGE_MARGIN, startY, CONTENT_WIDTH, headerHeight).fill(COLORS.deepEmerald);
        let x = PAGE_MARGIN;
        headers.forEach((h, i) => {
          doc
            .fillColor(COLORS.white)
            .font('Helvetica-Bold')
            .fontSize(8.4)
            .text(h, x + cellPadX, startY + 5.5, {
              width: colWidths[i] - cellPadX * 2,
            });
          x += colWidths[i];
        });
        doc.y = startY + headerHeight;
      };

      drawHeaderRow();

      rows.forEach((row, rIdx) => {
        doc.font('Helvetica').fontSize(8.5);
        const heights = row.map((cell, i) =>
          doc.heightOfString(cell, { width: colWidths[i] - cellPadX * 2, lineGap: 2 })
        );
        const rowHeight = Math.max(...heights, 14) + cellPadY * 2;

        if (doc.y + rowHeight > pageBottom()) {
          doc.addPage();
          drawHeaderRow();
        }

        const startY = doc.y;
        doc
          .rect(PAGE_MARGIN, startY, CONTENT_WIDTH, rowHeight)
          .fill(rIdx % 2 === 0 ? COLORS.white : COLORS.stone100);
        doc
          .rect(PAGE_MARGIN, startY, CONTENT_WIDTH, rowHeight)
          .strokeColor(COLORS.stone200)
          .lineWidth(0.5)
          .stroke();

        let x = PAGE_MARGIN;
        row.forEach((cell, i) => {
          doc
            .fillColor(i === 0 ? COLORS.stone900 : COLORS.stone700)
            .font(i === 0 ? 'Helvetica-Bold' : 'Helvetica')
            .fontSize(8.5)
            .text(cell, x + cellPadX, startY + cellPadY, {
              width: colWidths[i] - cellPadX * 2,
              lineGap: 2,
            });
          x += colWidths[i];
        });
        doc.y = startY + rowHeight;
      });

      doc.moveDown(0.7);
    };

    // =========================================================================
    // COVER PAGE
    // =========================================================================
    doc.rect(0, 0, doc.page.width, 185).fill(COLORS.deepEmerald);
    doc.rect(0, 185, doc.page.width, 5).fill(COLORS.accentEmerald);

    doc
      .fillColor('#A7F3D0')
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text('COMPLETE TECHNICAL STUDY MATERIAL & ARCHITECTURE GUIDE', PAGE_MARGIN, 38, {
        characterSpacing: 1.2,
      });

    doc
      .fillColor(COLORS.white)
      .font('Helvetica-Bold')
      .fontSize(30)
      .text('AgroNexa AI', PAGE_MARGIN, 58);

    doc
      .fillColor('#D1FAE5')
      .font('Helvetica')
      .fontSize(12.5)
      .text('Intelligent Agricultural Advisory & Crop Health Platform', PAGE_MARGIN, 96);

    doc
      .fillColor('#A7F3D0')
      .font('Helvetica-Oblique')
      .fontSize(10)
      .text('"Smarter Farming. Healthier Crops. Better Decisions."', PAGE_MARGIN, 118);

    doc
      .fillColor(COLORS.white)
      .font('Helvetica')
      .fontSize(9)
      .text(
        'Problem Statement Alignment: Smart India Hackathon (SIH25076)   |   Prepared for: Shivam Kumar Singh',
        PAGE_MARGIN,
        152
      );

    doc.y = 204;

    addCallout(
      'What You Will Master From This Study Material',
      'This guide explains the exact internal working of every feature built inside AgroNexa AI, step-by-step execution flows, exact external APIs and data origins (where weather, GPS coordinates, AI crop diagnoses, spray safety rules, and farm records come from), scientific formulas (Stull Delta T psychrometrics), security boundaries, and rapid-fire viva questions.',
      'emerald'
    );

    addSubHeading('Table of Contents');
    addTable(
      ['Chapter', 'Topic Covered', 'Key Focus Areas'],
      [
        ['Chapter 1', 'Project Vision, Architecture & Tech Stack', 'React 19, TypeScript, Express 4, Vite 8, Tailwind v4, GenAI SDK'],
        ['Chapter 2', 'Master Data Source & API Origin Matrix', 'Exact origin of live API data vs backend AI vs local persistence'],
        ['Chapter 3', 'Live Weather & Microclimate Intelligence', 'Browser GPS, Reverse Geocoding, Open-Meteo 7-Day API, Delta T'],
        ['Chapter 4', 'Weather-Aware Spray Advisory Engine', 'PAU & CIB&RC Verified Profiles, 6 Factors, 4 Strict Outcomes'],
        ['Chapter 5', 'AI Crop Disease Diagnosis Pipeline', 'Canvas Compression, /api/diagnosis Proxy, Strict JSON Schema'],
        ['Chapter 6', 'Multilingual Assistant, Voice & Farm Suite', '12 Languages, Web Speech API, RAG Citations, Farm & Crop Records'],
        ['Chapter 7', 'Error Handling, Safety Rules & Viva Q&A', 'No Silent Mocks, Zero Dosage Rule, Top 12 Examiner Q&As'],
      ],
      [0.16, 0.42, 0.42]
    );

    addSubHeading('Quick Technical Snapshot');
    addTable(
      ['Layer', 'Technologies & Services Used'],
      [
        ['Frontend UI', 'React 19.0, TypeScript, Vite 8.3, Tailwind CSS v4, Lucide Icons, Motion'],
        ['Backend Server', 'Node.js, Express 4.21 (server.ts on Port 3000), tsx runtime, dotenv'],
        ['AI Vision Engine', 'Google GenAI SDK (@google/genai) on server-side POST /api/diagnosis'],
        ['Live Weather API', 'Open-Meteo Forecast API (Current + Hourly + 7-Day Daily, Keyless HTTPS)'],
        ['Geocoding & GPS', 'Open-Meteo Geocoding API + Browser Geolocation API + BigDataCloud Reverse Geo'],
        ['Browser Capabilities', 'Camera (getUserMedia), Speech Synthesis (Read-Aloud), Speech Recognition, localStorage'],
      ],
      [0.24, 0.76]
    );

    doc.addPage();

    // =========================================================================
    // CHAPTER 1: ARCHITECTURE & TECH STACK
    // =========================================================================
    addChapterHeader(
      '01',
      'Project Vision, System Architecture & Tech Stack',
      'How the frontend, Express backend, AI models, and open meteorological APIs connect together.'
    );

    addParagraph(
      'AgroNexa AI is a full-stack, mobile-first agricultural advisory web platform inspired by Smart India Hackathon problem statement SIH25076. Unlike a basic AI chatbot wrapper, it integrates live field meteorology, verified Indian agricultural university protocols (PAU Ludhiana, ICAR, and CIB&RC), multimodal computer-vision crop pathology, and regional Indian language support into one unified workflow.'
    );

    addSubHeading('1.1 Full-Stack Request & Data Architecture');
    addCodeBlock('End-to-End Architecture Flow', [
      '+--------------------------------------------------------------------------+',
      '|             FRONTEND: React 19 + TypeScript + Tailwind CSS v4            |',
      '|  Farmer Dashboard | Crop Diagnosis | Live Weather | Spray Advisory       |',
      '|  AI Assistant     | My Crops       | Farm Plots   | Ask Expert | History |',
      '+---------------------+------------------------------+---------------------+',
      '                      |                              |                      ',
      '  POST /api/diagnosis | (JSON + compressed base64)   | Direct HTTPS Fetch   ',
      '                      v                              v                      ',
      '+------------------------------------+  +----------------------------------+',
      '|   BACKEND: Express 4 (server.ts)   |  |      LIVE OPEN WEATHER APIs      |',
      '|  - Runs on Port 3000 (Vite dev     |  | 1. Open-Meteo Geocoding API      |',
      '|    middleware / static dist prod)  |  | 2. Open-Meteo Forecast API       |',
      '|  - Keeps GEMINI_API_KEY secret     |  | 3. BigDataCloud Reverse Geo API  |',
      '|  - Calls @google/genai SDK with    |  | 4. Browser GPS (Geolocation API) |',
      '|    strict JSON responseSchema      |  +----------------------------------+',
      '+------------------------------------+                                      ',
    ]);

    addSubHeading('1.2 How Development & Production Server Execution Works');
    addBullets([
      {
        bold: 'Single Unified Server (server.ts)',
        text: 'Express listens on port 3000. In development mode (NODE_ENV !== "production"), Express mounts Vite as middleware (createViteServer with middlewareMode: true) so React hot-compiles on the same port as the /api/diagnosis backend route without CORS conflicts.',
      },
      {
        bold: 'Production Build Serving',
        text: 'Running "npm run build" compiles the React/TypeScript SPA into /dist. In production, Express serves /dist statically and handles SPA fallback routing while continuing to serve POST /api/diagnosis.',
      },
      {
        bold: 'Client-Side State & Navigation',
        text: 'App.tsx manages hash-based multi-page routing across 14 views (Landing, Dashboard, AI Assistant, Crop Diagnosis, Weather, Spray Advisory, My Crops, Farm Management, Ask Expert, Advisory History, Profile, Admin, Login/Register) wrapped inside LanguageProvider, AuthProvider, and ToastProvider.',
      },
    ]);

    // =========================================================================
    // CHAPTER 2: MASTER DATA SOURCE MATRIX
    // =========================================================================
    addChapterHeader(
      '02',
      'Master Data Source Matrix: Where Every Data Point Comes From',
      'Clear breakdown of live external APIs, AI inference, curated agronomy registries, and local storage.'
    );

    addParagraph(
      'During a viva or code walkthrough, examiners frequently ask: "Is this real live data or hardcoded data? Where does it come from?" The table below gives the exact origin of every dataset in AgroNexa AI so you can explain it with 100% precision.'
    );

    addTable(
      ['Feature / Module', 'Data Type', 'Exact Source / API Endpoint', 'How & When It Updates'],
      [
        [
          'Live Temperature, Humidity, Wind, Pressure, 7-Day Forecast',
          'Real-Time Live API',
          'Open-Meteo Forecast API (https://api.open-meteo.com/v1/forecast)',
          'Fetched live on page mount, city change, GPS click, or Refresh button.',
        ],
        [
          'City / Village to Coordinates (Lat, Lon)',
          'Real-Time Live API',
          'Open-Meteo Geocoding API (https://geocoding-api.open-meteo.com/v1/search)',
          'Called whenever user searches a city or clicks Evaluate Current Conditions.',
        ],
        [
          'Current User GPS Location & Locality Name',
          'Browser GPS + Live API',
          'navigator.geolocation + BigDataCloud Reverse Geocode Client API',
          'Requested on Weather/Dashboard load or clicking "Use Current Location".',
        ],
        [
          'Spray Decision & Factor Thresholds',
          'Live Weather + Verified Registry',
          'Live Open-Meteo hourly forecast evaluated against PAU / CIB&RC profiles in sprayEvaluationService.ts',
          'Re-computed asynchronously on every "Evaluate Current Conditions" click.',
        ],
        [
          'Crop Image Disease Diagnosis',
          'Real-Time Multimodal AI',
          'Backend POST /api/diagnosis -> Google GenAI SDK (@google/genai) with JSON Schema',
          'Executed live on any uploaded/captured crop image (JPG/PNG/WEBP).',
        ],
        [
          'Verified Agronomy Citations (RAG)',
          'Curated Static Registry',
          'VERIFIED_RAG_SOURCES in src/services/ragService.ts (PAU, ICAR-NRRI, IARI, CICR, IIVR, MoA&FW)',
          'Matched dynamically by crop/keyword after diagnosis and AI chat queries.',
        ],
        [
          'My Crops, Farm Plots, Expert Tickets, History',
          'Client Persistent Storage',
          'Browser localStorage keys (agronexa_crops, agronexa_farms, agronexa_expert_tickets, agronexa_history)',
          'Seeded with starter records; persists user additions/scans across reloads.',
        ],
      ],
      [0.24, 0.16, 0.34, 0.26]
    );

    addCallout(
      'Important Honesty Rule for Viva Defense',
      'Never claim localStorage records or the starter RAG bulletin list come from a live PostgreSQL/Qdrant server. Clearly explain: "Live Weather, Geocoding, GPS Reverse-Geocoding, and Multimodal AI Crop Diagnosis are 100% real-time external/backend API integrations, while farm plots, crop logs, and RAG citations are cleanly abstracted in modular service files (src/services/*) ready to connect directly to FastAPI + PostgreSQL + Qdrant in production."',
      'amber'
    );

    // =========================================================================
    // CHAPTER 3: LIVE WEATHER & MICROCLIMATE INTELLIGENCE
    // =========================================================================
    addChapterHeader(
      '03',
      'Live Weather & Microclimate Intelligence (How Weather Data Comes In)',
      'Exact pipeline from GPS coordinates to real degrees Celsius, Delta T, and ICAR agricultural risk indicators.'
    );

    addParagraph(
      'Earlier prototypes displayed static 28°C mock readings. In the current production build, all hardcoded weather data was removed from the dashboard and replaced with a live, multi-step meteorological pipeline in src/services/weatherService.ts and src/services/geocodingService.ts.'
    );

    addSubHeading('3.1 Step-by-Step Weather Retrieval Lifecycle');
    addBullets([
      {
        bold: 'Step 1 — Current GPS Detection',
        text: 'On opening Weather & Microclimate Intelligence or Farmer Dashboard, detectCurrentBrowserLocation() invokes window.navigator.geolocation.getCurrentPosition() (enabled in iframe via "geolocation" in metadata.json). It returns exact GPS latitude and longitude.',
      },
      {
        bold: 'Step 2 — Reverse Geocoding (Coordinates -> City Name)',
        text: 'reverseGeocodeCoordinates(lat, lon) sends a keyless HTTPS GET request to BigDataCloud Reverse Geocode Client API (https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=...&longitude=...&localityLanguage=en) to extract human-readable city/locality and state (e.g., "Patna, Bihar"). If unreachable, it gracefully displays coordinates.',
      },
      {
        bold: 'Step 3 — City Search & Preset Fallback',
        text: 'If GPS permission is denied or the farmer searches any town (e.g., "Amritsar, Punjab"), geocodeLocation() queries Open-Meteo Geocoding API. It handles Indian comma-separated strings intelligently: first querying the full text, then splitting tokens and ranking candidates by matching state/country qualifiers with an India tie-breaker.',
      },
      {
        bold: 'Step 4 — Open-Meteo Live Forecast Fetch',
        text: 'fetchLiveWeatherDashboardByCoords() requests current observations (temperature_2m, relative_humidity_2m, apparent_temperature, precipitation, weather_code, surface_pressure, wind_speed_10m, wind_direction_10m), hourly arrays (relative_humidity_2m, precipitation_probability), and 7-day daily summaries (weather_code, temperature_2m_max/min, precipitation_probability_max, uv_index_max) with timezone=auto.',
      },
      {
        bold: 'Step 5 — Data Transformation & Enrichment',
        text: 'Raw WMO numeric weather codes (0..99) are decoded by mapWmoWeatherCode() into readable text ("Clear Sky", "Overcast", "Rain Showers", "Thunderstorm"). Wind azimuth degrees (0-360°) are converted to 16-point compass headings (N, ESE, WNW) via degreesToCompass(). Daily average humidity is aggregated from the 24 hourly points per date.',
      },
    ]);

    addSubHeading('3.2 Scientific Calculation: Stull Wet-Bulb Depression (Delta T)');
    addParagraph(
      'Open-Meteo provides dry-bulb temperature (T in °C) and relative humidity (RH in %). AgroNexa AI computes wet-bulb temperature (Tw) using Roland Stull\'s (2011) empirical psychrometric equation and derives Delta T = T - Tw. Delta T measures how quickly spray droplets evaporate in mid-air before landing on crop leaves:'
    );

    addCodeBlock('Stull (2011) Empirical Psychrometric Formula in weatherService.ts', [
      'Tw = T * atan(0.151977 * sqrt(RH + 8.313659))',
      '   + atan(T + RH) - atan(RH - 1.676331)',
      '   + 0.00391838 * (RH^1.5) * atan(0.023101 * RH) - 4.686035',
      '',
      'Delta T = max(0, round(T - Tw, 1))   [Units: Degrees Celsius]',
      '  - Delta T < 2°C   : Too humid / slow drying / leaf dew or run-off risk',
      '  - Delta T 2–8°C   : Optimal droplet survival and foliar deposition window',
      '  - Delta T 8–10°C  : Elevated evaporation risk (Review Required)',
      '  - Delta T > 10°C  : Severe evaporation & drift risk (Unsuitable for spraying)',
    ]);

    addSubHeading('3.3 Dynamic ICAR Agricultural Risk Evaluator');
    addParagraph(
      'calculateAgriRisks(weather) dynamically recalculates all four risk cards directly from live readings (never static text):'
    );
    addBullets([
      {
        bold: 'Fungal Disease Risk',
        text: 'HIGH when RH >= 75% and temperature is 12–32°C (ideal spore incubation for Yellow Stripe Rust, Blight, and Rice Blast); MODERATE at RH >= 62%; LOW otherwise.',
      },
      {
        bold: 'Spray Suitability Overview',
        text: 'DO NOT SPRAY if wind > 15 km/h, rain probability >= 50%, temperature > 35°C, or Delta T > 10°C; REVIEW CONDITIONS for marginal wind/inversion/humidity/Delta T; OPTIMAL when all meteorological metrics sit in safe bands.',
      },
      {
        bold: 'Rain & Wash-Off Risk',
        text: 'Evaluates next-6-hour maximum hourly precipitation probability: HIGH (>= 50%), MODERATE (>= 25%), LOW (< 25%).',
      },
      {
        bold: 'Crop Heat Stress',
        text: 'Compares max(current temperature, today\'s forecast high): HIGH (>= 36°C), MODERATE (>= 31°C), LOW (< 31°C).',
      },
    ]);

    // =========================================================================
    // CHAPTER 4: WEATHER-AWARE SPRAY ADVISORY ENGINE
    // =========================================================================
    addChapterHeader(
      '04',
      'Weather-Aware Spray Advisory Engine (PAU & CIB&RC Verified Logic)',
      'How clicking "Evaluate Current Conditions" validates inputs, fetches hourly weather, and evaluates 6 factors.'
    );

    addParagraph(
      'Spraying crop protection products under unsafe wind, humidity, temperature, or impending rain wastes expensive chemicals, reduces pest control, causes off-target drift onto neighbouring crops/waterways, and harms operators. AgroNexa AI implements a dedicated asynchronous evaluation engine in src/services/sprayEvaluationService.ts.'
    );

    addSubHeading('4.1 Execution Sequence on Clicking "Evaluate Current Conditions"');
    addCodeBlock('Async Pipeline: runLiveSprayEvaluation(req)', [
      '1. Input Validation   -> validateSprayInputs(req): verifies Target Crop & Farm Location.',
      '                         Throws SprayInputValidationError with inline field errors if empty.',
      '2. Live Geocoding     -> geocodeLocation(req.location): converts town/district to (lat, lon).',
      '                         Throws LocationNotFoundError for unrecognized places.',
      '3. Live Hourly Fetch  -> fetchLiveSprayWeather(geo): retrieves current temp, RH, wind speed,',
      '                         wind gusts, wind direction, current rain + next 12 hours forecast.',
      '                         Throws WeatherApiError on HTTP/network failure (NO silent mock!).',
      '4. Agronomy Engine    -> evaluateSprayConditions(req, weather): matches verified PAU/CIB&RC',
      '                         crop-product profile -> scores 6 factors -> outputs final decision.',
    ]);

    addSubHeading('4.2 Verified PAU / CIB&RC Registry (Why No Universal Thresholds?)');
    addParagraph(
      'Different chemical formulations behave differently in the field: a contact wettable powder fungicide like Mancozeb 75% WP requires up to 6 rain-free hours to avoid wash-off, whereas a systemic SC formulation like Azoxystrobin + Difenoconazole needs ~2 hours. Neem oil (Azadirachtin) degrades under high heat/UV (>33°C), while Imidacloprid 17.8% SL carries strict honeybee pollinator warnings during flowering.'
    );
    addParagraph(
      'Therefore, AgroNexa AI maintains a registry of 9 verified PAU / CIB&RC / ICAR-IARI profiles (Propiconazole 25% EC, Tebuconazole 25.9% EC, Tricyclazole 75% WP, Azoxystrobin + Difenoconazole SC, Mancozeb 75% WP, Copper Oxychloride 50% WP, Imidacloprid 17.8% SL, Chlorantraniliprole 18.5% SC, and Azadirachtin Neem Oil). If the product field is blank OR the crop–product combination is not in the verified registry, the engine refuses to guess and returns "Insufficient data.".'
    );

    addSubHeading('4.3 The 6 Evaluated Factors ("Why This Decision?" Breakdown)');
    addTable(
      ['Factor Evaluated', 'Live Data Checked', 'Agronomic Risk Assessed'],
      [
        ['1. Wind Speed & Drift', 'Sustained wind km/h, wind gusts km/h, next-6h peak wind', 'Aerial drift (>14–15 km/h or gusts >20–22 km/h) AND calm thermal inversion (<2 km/h).'],
        ['2. Wind Direction', 'Compass heading & azimuth degrees (0–360°)', 'Crosswind walking safety and downwind buffers away from homes, waterways, apiaries.'],
        ['3. Humidity & Evaporation', 'Relative Humidity % + Stull Delta T (°C)', 'Rapid droplet evaporation (RH <40% or Delta T >10°C) vs slow drying/dew (RH >85%).'],
        ['4. Rainfall & Rain-Fast', 'Current precipitation mm + hourly rain prob/mm across product rain-fast window (2h–6h)', 'Chemical wash-off before foliar absorption.'],
        ['5. Ambient Temperature', 'Current °C & feels-like °C vs product min/max bounds', 'Phytotoxicity / leaf scorching & volatilization at high heat; poor uptake in cold.'],
        ['6. Crop & Product Labels', 'Crop–product registry match + formulation restrictions', 'Pollinator/flowering alerts, Basmati MRL notes, PHI waiting periods (ZERO dosages).'],
      ],
      [0.24, 0.34, 0.42]
    );

    addSubHeading('4.4 Strict 4-Outcome Decision Logic & Safety Guarantees');
    addBullets([
      { bold: 'Conditions may be suitable. (SUITABLE)', text: 'All 6 factors pass verified crop–product thresholds.' },
      { bold: 'Review required. (REVIEW REQUIRED)', text: 'No factor is unsuitable, but one or more factors sit in marginal zones (e.g., calm inversion risk, borderline wind, high humidity/dew, or insecticide pollinator check).' },
      { bold: 'Conditions are unsuitable. (UNSUITABLE)', text: 'Any critical threshold is breached (high wind/gusts, active rain or rain forecast inside rain-fast window, excessive temperature, or severe Delta T evaporation).' },
      { bold: 'Insufficient data. (INSUFFICIENT DATA)', text: 'Product name is missing or the crop–product pair lacks verified PAU/CIB&RC thresholds.' },
    ]);

    addCallout(
      'Non-Negotiable Safety Rules Built Into Spray Advisory',
      '1) Pesticide dosages are NEVER auto-recommended anywhere in the system.\n2) Mock weather is NEVER silently displayed as live weather: if Open-Meteo fails, an explicit error banner appears with Retry, and an opt-in "Load Demo Weather (Offline Preview Only)" button clearly marks the entire screen as DEMO DATA — NOT LIVE WEATHER.',
      'amber'
    );

    // =========================================================================
    // CHAPTER 5: AI CROP DISEASE DIAGNOSIS PIPELINE
    // =========================================================================
    addChapterHeader(
      '05',
      'AI Crop Disease Diagnosis (Multimodal Computer Vision Pipeline)',
      'How any uploaded or camera-captured crop photo becomes a structured pathology report in seconds.'
    );

    addParagraph(
      'The Crop Diagnosis module (CropDiagnosis.tsx, diagnosisService.ts, and server.ts) accepts any crop leaf, stem, fruit, or plant photo—not limited to hardcoded sample crops—and runs real-time multimodal AI vision analysis through a secure Express backend.'
    );

    addSubHeading('5.1 Complete Step-by-Step Image Diagnosis Workflow');
    addBullets([
      {
        bold: 'Step 1 — Image Acquisition (Upload or Live Camera)',
        text: 'Farmers can drag-and-drop/browse JPG, PNG, or WEBP files (validated <= 10 MB) OR open the live rear camera via navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }) and snapshot a frame using an offscreen HTML5 <canvas>.',
      },
      {
        bold: 'Step 2 — Client-Side Resize & Compression',
        text: 'prepareImageForUpload() scales any high-resolution phone photo down to a maximum dimension of 1280px and compresses it to JPEG quality 0.85 via Canvas toDataURL(). This cuts upload bandwidth by ~80% for rural mobile networks while preserving crisp leaf lesion detail.',
      },
      {
        bold: 'Step 3 — Secure Backend Proxy (POST /api/diagnosis)',
        text: 'The browser sends { imageBase64, mimeType, cropHint, language, location } to Express on /api/diagnosis. Express validates MIME types against an allowlist (image/jpeg, image/png, image/webp), reads process.env.GEMINI_API_KEY strictly on the server (never exposed in client JavaScript), and calls @google/genai.',
      },
      {
        bold: 'Step 4 — Structured JSON Schema Enforcement',
        text: 'The Gemini call configures responseMimeType: "application/json" and a strict responseSchema (DIAGNOSIS_RESPONSE_SCHEMA) requiring 13 typed fields: isPlantImage (rejects non-plant photos politely), crop, detectedCondition, confidencePercent, severity ("Healthy"|"Mild"|"Moderate"|"Severe"), briefIntroduction, estimatedYieldImpact, bestTimeToAct, possibleSymptoms[], protectionGuide[], recommendedNextSteps[] (exactly 4 categories: Cultural, Biological, Chemical (Safety First), Monitoring), preventionTips[], and disclaimer.',
      },
      {
        bold: 'Step 5 — RAG Matching, Voice Read-Aloud & Report Export',
        text: 'diagnosisService.ts normalizes the payload, attaches verified ICAR/PAU knowledge citations via matchVerifiedSources(), logs the diagnosis automatically into Advisory History, and unlocks two farmer-accessibility utilities: Web Speech API Read-Aloud (window.speechSynthesis) and a downloadable plain-text Diagnostic Report (.txt).',
      },
    ]);

    // =========================================================================
    // CHAPTER 6: MULTILINGUAL ASSISTANT, VOICE & FARM MANAGEMENT
    // =========================================================================
    addChapterHeader(
      '06',
      'Multilingual Assistant, Voice Mode & Farm Management Suite',
      'How regional language switching, voice queries, RAG citations, and farm record persistence work.'
    );

    addSubHeading('6.1 Regional Indian Languages & Voice Interaction');
    addBullets([
      {
        bold: '12 Supported Languages (LanguageContext.tsx)',
        text: 'Supports English, Hindi, Punjabi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, and Odia. Switching languages dynamically updates UI labels, routes AI Assistant replies in English/Punjabi/Hindi, and instructs the backend /api/diagnosis prompt to write all diagnostic descriptions in the farmer\'s selected language.',
      },
      {
        bold: 'Hands-Free Voice Input & Audio Output',
        text: 'Voice capture uses browser Web Speech Recognition (with microphone permission declared in metadata.json), converts spoken questions into text transcripts, and passes them directly to AgriculturalAssistant.tsx via App.tsx state. Diagnostic outputs can be spoken aloud via window.speechSynthesis for low-literacy accessibility.',
      },
      {
        bold: 'RAG Knowledge Grounding (ragService.ts)',
        text: 'Maintains verified institutional references from PAU Ludhiana, ICAR-NRRI, ICAR-IARI New Delhi, ICAR-CICR Nagpur, ICAR-IIVR Varanasi, and MoA&FW (PMKSY), complete with official reference IDs and clickable SourceDetailModal inspection cards.',
      },
    ]);

    addSubHeading('6.2 Farm, Crop, History & Expert Escalation Persistence');
    addParagraph(
      'Operational records are isolated inside dedicated service modules backed by browser localStorage so changes persist immediately across page refreshes while keeping the UI decoupled from backend database details:'
    );
    addBullets([
      { bold: 'My Crops (cropService.ts -> agronexa_crops)', text: 'Full CRUD (add, update, delete) for crop varieties, acreage, planting date, growth stage, health status, and harvest targets.' },
      { bold: 'Farm Management (farmService.ts -> agronexa_farms)', text: 'Manages field plots, locations, soil types (Loamy, Clay Loam, Alluvial, Black Soil), and irrigation systems (Tube Well, Drip, Canal, Sprinkler).' },
      { bold: 'Ask Expert (expertService.ts -> agronexa_expert_tickets)', text: 'Lets farmers escalate uncertain diagnoses or urgent outbreaks to PAU / KVK Extension Desks with urgency levels (Standard, Urgent, Emergency) and ticket status tracking.' },
      { bold: 'Advisory History (historyService.ts -> agronexa_history)', text: 'Central timeline automatically recording every completed AI Crop Diagnosis and live Spray Advisory evaluation.' },
    ]);

    // =========================================================================
    // CHAPTER 7: ERROR HANDLING, TESTING & VIVA QUICK-REFERENCE
    // =========================================================================
    addChapterHeader(
      '07',
      'Error Handling, Edge-Case Verification & Viva Quick-Reference',
      'How failures are handled cleanly and the top examiner questions with crisp spoken-ready answers.'
    );

    addSubHeading('7.1 Typed Error Architecture & 8 Verified Spray Test Scenarios');
    addParagraph(
      'Rather than swallowing failures or displaying fake numbers, AgroNexa AI defines dedicated error classes: SprayInputValidationError, LocationNotFoundError, GeocodingApiError, WeatherApiError, and GeolocationDetectionError. All 8 required spray evaluation scenarios were verified programmatically:'
    );
    addTable(
      ['#', 'Tested Scenario', 'Expected & Verified System Behavior'],
      [
        ['1', 'Valid crop + valid Indian location + verified product', 'Live Open-Meteo geocoding + forecast fetched; 6 factors evaluated; real status displayed.'],
        ['2', 'Empty required fields (Crop or Location blank)', 'Inline field validation error thrown; API call blocked until fields are completed.'],
        ['3', 'Weather API failure (HTTP 503 / network offline)', 'Throws WeatherApiError; displays Retry banner + opt-in Demo Fallback (never silent mock).'],
        ['4', 'Invalid location ("XyzNonExistentVillage99999")', 'Throws LocationNotFoundError; shows clear "Farm Location Not Found" alert.'],
        ['5', 'Missing product information (blank chemical field)', 'Returns "Insufficient data." while still showing live weather telemetry.'],
        ['6', 'High wind conditions (26 km/h, gusts 34 km/h)', 'Returns "Conditions are unsuitable." citing aerial spray drift ceiling breach.'],
        ['7', 'Rain expected within rain-fast window (80%, 3.4 mm)', 'Returns "Conditions are unsuitable." citing wash-off risk within product rain-fast hours.'],
        ['8', 'Unverified crop-product pair (e.g. Dragonfruit / unknown spray)', 'Returns "Insufficient data." refusing to invent universal chemical thresholds.'],
      ],
      [0.06, 0.42, 0.52]
    );

    addSubHeading('7.2 Top 12 Viva Questions & Model Answers');
    const vivaQAs: { q: string; a: string }[] = [
      {
        q: 'Q1. How does AgroNexa AI get real-time weather data without requiring a paid API key?',
        a: 'It uses the open-source Open-Meteo Geocoding API (to convert village/district names into latitude and longitude) and the Open-Meteo Forecast API (which aggregates high-resolution national weather models for live temperature, humidity, wind speed/gusts/direction, pressure, and 7-day/hourly forecasts) over direct HTTPS.',
      },
      {
        q: 'Q2. How do you fetch the user\'s current location and convert it into a city name?',
        a: 'We call the browser\'s native navigator.geolocation.getCurrentPosition() API (enabled via geolocation permission in metadata.json) to read GPS latitude and longitude, then pass those coordinates to BigDataCloud\'s client reverse-geocoding endpoint to resolve the readable city and state name.',
      },
      {
        q: 'Q3. What is Delta T, how do you calculate it, and why does it matter in agriculture?',
        a: 'Delta T is the wet-bulb depression (Dry-Bulb Temperature minus Wet-Bulb Temperature), calculated using Roland Stull\'s 2011 psychrometric formula from temperature and relative humidity. In spraying, Delta T between 2°C and 8°C is optimal; above 10°C spray droplets evaporate before hitting the leaf, while below 2°C slow drying causes leaf run-off.',
      },
      {
        q: 'Q4. Why did you NOT use a single universal wind or rain threshold for all pesticides?',
        a: 'Because rain-fast windows, temperature ceilings, and pollinator restrictions vary by chemistry—for example, contact fungicides like Mancozeb need up to 6 rain-free hours, whereas systemic triazoles need 2–3 hours, and neem oil causes leaf burn above 33°C. If a crop–product pair is unverified, we return "Insufficient data." rather than risking unsafe advice.',
      },
      {
        q: 'Q5. Why does AgroNexa AI never automatically recommend pesticide dosages?',
        a: 'Automated dosage suggestions carry severe legal, crop-injury, and food-safety (MRL) liability. Our platform provides weather-safe timing and label precautions while explicitly directing farmers to verify dosages on the CIB&RC statutory container label or with a local KVK officer.',
      },
      {
        q: 'Q6. Why is the Gemini AI API called from server.ts instead of directly inside React?',
        a: 'Calling Gemini from the Express backend (POST /api/diagnosis) keeps GEMINI_API_KEY strictly on the server so it is never bundled into browser JavaScript where anyone could inspect DevTools and steal it. It also lets the server validate MIME types and enforce a strict JSON schema.',
      },
      {
        q: 'Q7. How do you guarantee the AI crop diagnosis returns consistent UI cards instead of messy paragraphs?',
        a: 'In server.ts we pass responseMimeType: "application/json" along with a strict DIAGNOSIS_RESPONSE_SCHEMA defining all 13 typed properties (crop, condition, severity, confidence, symptoms, protection guide, and 4 structured next-step categories). The client also normalizes values defensively.',
      },
      {
        q: 'Q8. What happens if a user uploads a random non-plant photo (like a car or selfie) to Crop Diagnosis?',
        a: 'The response schema includes a boolean field "isPlantImage" and explicit prompt instructions to set it to false for non-plant photos and politely ask the user to upload a clear leaf, stem, or fruit photo.',
      },
      {
        q: 'Q9. Why do you resize and compress uploaded images on the client before sending them to the backend?',
        a: 'Rural farmers often use 4G/3G networks and modern phones produce 5–10 MB photos. prepareImageForUpload() resizes images to max 1280px at 0.85 JPEG quality via HTML5 Canvas, dramatically speeding up uploads and lowering memory/bandwidth usage without losing visible disease lesions.',
      },
      {
        q: 'Q10. How do you handle Weather API outages or misspelled farm locations?',
        a: 'We never silently substitute mock weather as live data. Unrecognized locations throw LocationNotFoundError and API failures throw WeatherApiError, rendering an explicit error banner with Retry. Only on API outage can the user explicitly opt into a clearly badged "DEMO DATA — NOT LIVE WEATHER" preview.',
      },
      {
        q: 'Q11. Why did you choose Express + Vite middleware on a single port (3000)?',
        a: 'Running Vite inside Express middleware on port 3000 serves both the React SPA and the /api/diagnosis API from the exact same origin, eliminating CORS configuration overhead in development and matching the single-port Cloud Run deployment architecture.',
      },
      {
        q: 'Q12. What are the current limitations and your future production roadmap?',
        a: 'Currently, user farm plots, crops, expert tickets, and advisory history are stored in browser localStorage, and RAG citations use a curated in-memory registry. Because all data access is cleanly isolated inside src/services/*, the next phase can swap those service functions to a FastAPI backend with PostgreSQL for multi-device accounts, Qdrant vector search for full ICAR/PAU PDF RAG, and SMS/WhatsApp weather alerts.',
      },
    ];

    for (const item of vivaQAs) {
      doc.font('Helvetica-Bold').fontSize(9.5);
      const qH = doc.heightOfString(item.q, { width: CONTENT_WIDTH, lineGap: 2 });
      doc.font('Helvetica').fontSize(9.2);
      const aH = doc.heightOfString(item.a, { width: CONTENT_WIDTH - 10, lineGap: 2.5 });
      ensureSpace(qH + aH + 14);

      doc
        .fillColor(COLORS.deepEmerald)
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .text(item.q, PAGE_MARGIN, doc.y, { width: CONTENT_WIDTH, lineGap: 2 });
      doc
        .fillColor(COLORS.stone700)
        .font('Helvetica')
        .fontSize(9.2)
        .text(item.a, PAGE_MARGIN + 10, doc.y + 2, { width: CONTENT_WIDTH - 10, lineGap: 2.5 });
      doc.moveDown(0.5);
    }

    addSubHeading('7.3 Live Viva Demo Walkthrough (5-Minute Presentation Order)');
    addBullets([
      {
        bold: '1. Start on Farmer Dashboard',
        text: 'Point out today\'s real calendar date, live GPS/Open-Meteo temperature (never hardcoded 28°C), and dynamic advisory banner driven by real-time fungal & spray risk indicators.',
      },
      {
        bold: '2. Open Weather & Microclimate Intelligence',
        text: 'Click "Use Current Location" to show browser GPS + reverse geocoding + real 7-day Open-Meteo forecast and live Delta T calculation; then search any Indian city (e.g., "Patna, Bihar" or "Ludhiana, Punjab") to prove live geocoding.',
      },
      {
        bold: '3. Demonstrate Weather-Aware Spray Advisory',
        text: 'Click "Evaluate Current Conditions" for Wheat + Propiconazole 25% EC -> expand "Why this decision?" to show all 6 evaluated factors and PAU/CIB&RC benchmarks. Then clear the Chemical field and click Evaluate to demonstrate the "Insufficient data." safety guard, and test a fake village name to show explicit LocationNotFoundError handling.',
      },
      {
        bold: '4. Showcase AI Crop Disease Diagnosis',
        text: 'Upload any real leaf photo (or capture via camera) -> highlight the client-side compression, server-side Gemini JSON schema output (Brief Introduction, Symptoms, How to Protect Your Crop, 4 Next-Step cards), Listen (TTS read-aloud), and Download Report.',
      },
      {
        bold: '5. Conclude with Multilingual Switch & Advisory History',
        text: 'Switch language to Hindi or Punjabi in the top bar and open Advisory History to show that every diagnosis and live spray evaluation is logged automatically.',
      },
    ]);

    addCallout(
      'Final Viva Tip — Confident One-Line Summary',
      '"AgroNexa AI is a full-stack, safety-first AgriTech platform combining live Open-Meteo meteorology, Stull psychrometric Delta T physics, verified PAU/CIB&RC spray logic, and server-side multimodal Gemini crop diagnostics into one farmer-friendly multilingual web application."',
      'emerald'
    );

    // =========================================================================
    // STAMP HEADERS & PAGE NUMBERS ACROSS ALL BUFFERED PAGES
    // =========================================================================
    const range = doc.bufferedPageRange();
    const totalPages = range.count;
    for (let i = range.start; i < range.start + totalPages; i++) {
      doc.switchToPage(i);
      const pageNum = i + 1;
      const savedBottomMargin = doc.page.margins.bottom;
      const savedTopMargin = doc.page.margins.top;
      doc.page.margins.bottom = 0;
      doc.page.margins.top = 0;

      if (pageNum > 1) {
        doc
          .fillColor(COLORS.stone500)
          .font('Helvetica')
          .fontSize(8)
          .text(
            'AgroNexa AI — Technical Study Material & Data Flow Reference (SIH25076)',
            PAGE_MARGIN,
            24,
            { width: CONTENT_WIDTH * 0.8, lineBreak: false }
          );
        doc
          .moveTo(PAGE_MARGIN, 37)
          .lineTo(PAGE_MARGIN + CONTENT_WIDTH, 37)
          .strokeColor(COLORS.stone200)
          .lineWidth(0.6)
          .stroke();
      }

      const footerY = doc.page.height - 32;
      doc
        .moveTo(PAGE_MARGIN, footerY - 6)
        .lineTo(PAGE_MARGIN + CONTENT_WIDTH, footerY - 6)
        .strokeColor(COLORS.stone200)
        .lineWidth(0.6)
        .stroke();

      doc
        .fillColor(COLORS.stone500)
        .font('Helvetica')
        .fontSize(8)
        .text('AgroNexa AI | Shivam Kumar Singh', PAGE_MARGIN, footerY, {
          width: CONTENT_WIDTH / 2,
          lineBreak: false,
        });

      doc
        .fillColor(COLORS.stone500)
        .font('Helvetica-Bold')
        .fontSize(8)
        .text(`Page ${pageNum} of ${totalPages}`, PAGE_MARGIN + CONTENT_WIDTH / 2, footerY, {
          width: CONTENT_WIDTH / 2,
          align: 'right',
          lineBreak: false,
        });

      doc.page.margins.bottom = savedBottomMargin;
      doc.page.margins.top = savedTopMargin;
    }

    doc.end();

    stream.on('finish', () => resolve());
    stream.on('error', reject);
  });
}

generatePdf()
  .then(() => {
    const stat = fs.statSync(OUTPUT_PATH);
    console.log(`Generated PDF successfully: ${OUTPUT_PATH} (${(stat.size / 1024).toFixed(1)} KB)`);
  })
  .catch((err) => {
    console.error('Failed to generate study material PDF:', err);
    process.exit(1);
  });
