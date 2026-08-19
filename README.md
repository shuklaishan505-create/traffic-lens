# 🚀 TrafficLens - Real-Time Traffic Intelligence & Decision-Support Ecosystem

> **A Next-Generation Urban Mobility, Pollution Mitigation & Multi-Modal Transit Decision-Support Platform**
> 
> *Integrated with Official Public Transit Data from the Delhi Open Transit Data (OTD) Platform (https://otd.delhi.gov.in/)*

---

## 🎯 Refined Problem Statement

> **"Address rising traffic congestion and transportation-related pollution through smarter, integrated transportation ecosystems that improve route efficiency, public transit reliability, parking accessibility, and real-time commuter decision-making across public and private transport."**

---

## 🧠 Core Concept: Decision-Support Ecosystem

**TrafficLens is designed as an intelligent decision-support ecosystem rather than merely a navigation application.**

Traditional turn-by-turn navigation apps funnel all drivers into the same fastest roadway, exacerbating traffic jams and ignoring environmental emissions, transit schedules, and parking availability. 

TrafficLens acts as a **holistic mobility optimizer** that ingests multi-layer urban data, forecasts upcoming congestion horizons, computes multi-criteria utility scores, and proactively guides commuters toward faster, cleaner, and more economical travel decisions.

### Decision-Support Architecture Pipeline:

```
[ Commuter Input & Travel Preferences ]
                   ↓
[ Multi-Layer Transportation Data Ingestion ]
  • Official Delhi OTD GTFS Static Schedules (Routes, Stops, Timetables, Trips)
  • Real-Time Road Sensor Congestion & Velocity Telemetry
  • Environmental Air Quality (AQI) Sensor Grid (PM2.5, PM10, NO₂, CO₂)
  • Smart Parking Garage Vacancy & EV Charger Feeds
  • Dynamic Hazard & Incident Feeds (Accidents, Roadblocks, Weather)
                   ↓
[ Temporal Traffic Congestion Prediction Engine ]
  • Current Baseline → +15 Min Projection → +30 Min Peak → +60 Min Horizon
                   ↓
[ Multi-Criteria Utility Evaluation (Normalized Smart Score) ]
  • Travel Time (40%) + Traffic Congestion (25%) + CO₂ Emissions (20%) + Cost (15%)
                   ↓
[ Proactive Smart Route & Multi-Modal Recommendation ]
  • Best Overall Holistic Utility (e.g., Shared E-Bike + DMRC Metro vs. Congested Solo Car)
                   ↓
[ Faster + More Efficient + More Sustainable Journey Outcome ]
```

---

## 🔍 The 12 Real-World Commuter Problems Targeted

TrafficLens directly targets the 12 most critical pain points in modern urban transportation:

1. **Traffic congestion and unpredictable travel times**
2. **Increasing vehicle emissions and transportation-related pollution**
3. **Difficulty choosing the most efficient route**
4. **Lack of coordination between public and private transportation**
5. **Public transit delays and overcrowding**
6. **Lack of convenient transit information**
7. **Parking availability and parking-search inefficiency**
8. **Sudden traffic disruptions caused by accidents, roadblocks, weather, or other incidents**
9. **Lack of predictive information about upcoming congestion**
10. **Difficulty comparing transportation options based on time, cost, traffic and environmental impact**
11. **Lack of convenient multi-modal journey planning**
12. **Limited ability for commuters to make proactive and sustainable travel decisions**

---

## 🛡️ "Problems We Solve" — 8 Core Solution Pillars

The application features a dedicated **"Problems We Solve"** matrix categorizing the 12 commuter pain points into 8 core functional pillars:

| Pillar | Category Name | Targeted Problems | Traditional Urban Bottleneck | TrafficLens Smart City Solution |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Traffic Congestion** | Problems 1, 9 | Uncoordinated private vehicles clog highways during peak hours. | Real-time congestion monitoring and predictive diversion to dedicated bus/metro corridors. |
| **2** | **Pollution** | Problems 2, 12 | Tailpipe exhaust causes hazardous PM2.5/NO₂ smog spikes; commuters lack carbon visibility. | Environmental AQI matrix and carbon scoring that incentivize zero-emission cycling and electric transit. |
| **3** | **Unpredictable Travel Time** | Problems 1, 8, 9 | Commuters leave blindly without knowing if traffic will worsen mid-trip. | Temporal forecasting horizons (+15m, +30m, +60m) with optimal departure window recommendations. |
| **4** | **Public Transit Inefficiency** | Problems 5, 6 | Unreliable schedules and lack of stop information cause low public transit adoption. | Direct integration with official Delhi Open Transit Data (OTD) GTFS static repository with crowd load tracking. |
| **5** | **Parking Problems** | Problem 7 | Drivers circle crowded commercial hubs for 15-25 minutes looking for open parking. | Live IoT parking navigator displaying garage vacancy, open EV chargers, and digital QR reservation passes. |
| **6** | **Incident Disruptions** | Problem 8 | Collisions, roadblocks, and waterlogging trigger stationary bottlenecks without warning. | Instant hazard feed and citizen reporting system that dynamically recalibrates routes around disruptions. |
| **7** | **Poor Route Selection** | Problems 3, 10 | Navigation apps prioritize raw minutes over cost, traffic stress, and high emissions. | Multi-criteria Smart Scoring balancing Time, Congestion, CO₂, and Cost to crown the truly optimal journey. |
| **8** | **Lack of Multi-Modal Coordination** | Problems 4, 11, 12 | Metro, buses, e-bikes, and walking operate in disconnected silos. | Synchronized Multi-Modal Journey Planner uniting E-Bikes, DMRC Metro, and Skywalks into one journey. |

---

## 📐 Solution Scope & Technical Capabilities

### 1. Traffic Intelligence (Homepage Focus)
- Real-time city-wide congestion monitoring across major arterial corridors (*Mahatma Gandhi Ring Road, NH-48 Airport Expressway, Barapullah Elevated Road, Vikas Marg, Outer Ring Road*).
- Live average velocity indicators, delay indexes, active vehicle density, and corridor-level traffic indicators.

### 2. Multi-Criteria Smart Route Recommendation
- Evaluates and ranks alternatives across **Car, Bike, Bus, Metro, Walking, and Multi-Modal** options.
- Applies the **Normalized Smart Score** utility formula:

$$\text{Smart Score} = 100 - \Big( 0.40 \times \bar{T}_{\text{time}} + 0.25 \times \bar{C}_{\text{traffic}} + 0.20 \times \bar{E}_{\text{CO}_2} + 0.15 \times \bar{K}_{\text{cost}} \Big)$$

- **Key Design Rule**: The system recommends the route with the **highest overall Smart Score** rather than automatically defaulting to the fastest route.

### 3. Official Public Transit Integration (Delhi OTD GTFS)
- Uses authentic static GTFS data from the **Delhi Open Transit Data Platform** ([https://otd.delhi.gov.in/](https://otd.delhi.gov.in/)):
  - **Routes (`routes.txt`)**: DTC 502, 534, 419, 181, 212, 729, 620, 108, EXP-4, DMRC Blue Line, Yellow Line, Red Line, Airport Express, Magenta Line.
  - **Stops (`stops.txt`)**: 27 real Delhi transit hubs and terminals with exact GPS coordinates.
  - **Trips & Stop Times (`trips.txt`, `stop_times.txt`)**: Ordered stop sequences and approximate scheduled arrival/departure times.
  - **Agencies (`agency.txt`)**: Delhi Transport Corporation (DTC), DIMTS, Delhi Metro Rail Corporation (DMRC).
- **Truth-in-Data Demarcation**: Dynamic telemetry (occupancy %, congestion delays, simulated GPS movement) is clearly labeled as simulated unless an authorized real-time API key (`OTD_REALTIME_API_KEY`) is provided in `.env`.

### 4. Pollution Intelligence & Air Quality Matrix
- Live multi-station monitoring of **AQI, PM2.5, PM10, NO₂, CO₂, SO₂, and Ozone** (*ITO Central, Anand Vihar DPCC, Nehru Place, IGI Airport T3, Lodhi Garden*).
- Interactive Carbon Footprint Calculator comparing grams of CO₂ emitted and equivalent tree-absorption offset days.

### 5. Smart Parking Management
- Real-time multi-deck garage occupancy, available EV charging bays, and hourly tariff structures.
- Instant digital parking pass generator with cryptographically formatted QR reservation passes.

### 6. Temporal Traffic Congestion Forecasting (AI Forecast Page)
- Predicts upcoming congestion levels for:
  - **Current Baseline (Now)**
  - **+15 Minutes Horizon**
  - **+30 Minutes Peak Horizon**
  - **+60 Minutes (+1 Hour) Horizon**
- **Methodology Disclosure**: Uses mathematical time-series decay, historical diurnal traffic vectors, and scenario impedance modeling. (Prototype decision-support technique; does not claim trained deep learning weights).

### 7. Incident Intelligence & Citizen Hazard Reporting
- Monitors simulated and citizen-reported road incidents (accidents, waterlogging, roadblocks, pollution alerts).
- Automatically advises dynamic rerouting around blocked sectors.

### 8. Multi-Modal Journey Comparison
- Direct side-by-side comparison of **Solo Private Car** vs. **Synchronized Multi-Modal Journey** (*Shared E-Bike → DMRC Metro Express → Covered Walkway*).
- Highlights tangible savings: **79% less CO₂**, **₹80-₹150 saved daily**, **zero highway traffic exposure**, and **+145 active calories burned**.

---

## ⚠️ Important Scope Boundary

To ensure complete clarity regarding the system's operational role:

> **TrafficLens is an intelligent decision-support ecosystem for commuters and urban transportation authorities.**
> 
> **The current prototype does NOT claim to directly control:**
> - ❌ Physical traffic signals or traffic light phasing
> - ❌ Physical road barriers or highway infrastructure
> - ❌ Real public transit vehicles, trains, or dispatch actuators
> - ❌ Municipal city-wide traffic enforcement networks
>
> In real-world deployment, TrafficLens is designed to integrate downstream with IoT roadside sensor grids, municipal traffic management centers (TMC), automated vehicle location (AVL) GPS feeds, and smart-city actuators.

---

## 📡 REST API Documentation

### Public Transit (Delhi OTD GTFS):
| Endpoint | Method | Description |
| :--- | :---: | :--- |
| `/api/public-transport` | `GET` | Derived public transit fleet with real GTFS routes and simulated telemetry |
| `/api/public-transport/routes` | `GET` | All real Delhi transit routes (`routes.txt`) |
| `/api/public-transport/stops` | `GET` | All real Delhi transit stops (`stops.txt`) with coordinates |
| `/api/public-transport/routes/:routeId` | `GET` | Detailed stop sequence and trips for a specific route |
| `/api/public-transport/stops/:stopId` | `GET` | Stop details, serving routes, and next scheduled arrivals |
| `/api/public-transport/search?q=` | `GET` | Search routes and stops by keyword, line number, or landmark |
| `/api/public-transport/upcoming?stopId=` | `GET` | Upcoming scheduled departure/arrival services for any stop |
| `/api/data-sources` | `GET` | Breakdown of real vs. simulated data sources |

### Decision-Support & Smart City APIs:
| Endpoint | Method | Description |
| :--- | :---: | :--- |
| `/api/health` | `GET` | System health check, refined problem statement, and scope boundary |
| `/api/problems-solved` | `GET` | 8 core problem pillars, 12 targeted pain points, and decision flow |
| `/api/hubs` | `GET` | Major Delhi transit hubs and interchanges |
| `/api/traffic` | `GET` | Current congestion indices and road corridor velocities |
| `/api/air-quality` | `GET` | Multi-station AQI readings (PM2.5, PM10, NO₂, CO₂) and 24h trends |
| `/api/parking` | `GET` | Multi-level parking garage vacancies and EV charger status |
| `/api/parking/reserve` | `POST` | Advance parking slot reservation and digital QR pass |
| `/api/routes` | `POST` | Multi-criteria route generation with normalized scoring |
| `/api/prediction` | `GET` | Temporal traffic predictions (+15m, +30m, +60m) |
| `/api/alerts` | `GET` / `POST` | Active road hazard feed and citizen hazard reporting |
| `/api/simulate` | `POST` | Scenario trigger (`rush_hour`, `heavy_rain_accident`, `eco_day`, `normal`) |

---

## ⚡ Installation & Demonstration

```bash
# 1. Install all dependencies across root, backend, and frontend
npm run install:all

# 2. Start both Backend API Server (Port 5000) and Frontend App (Port 5173) concurrently
npm run dev
```

- **Frontend Decision-Support Dashboard**: [http://localhost:5173](http://localhost:5173)
- **Backend API & System Health**: [http://localhost:5000/api/health](http://localhost:5000/api/health)
- **Problems We Solve Matrix**: [http://localhost:5000/api/problems-solved](http://localhost:5000/api/problems-solved)
- **Data Sources Specification**: [http://localhost:5000/api/data-sources](http://localhost:5000/api/data-sources)

---

## 🌐 Running TrafficLens on Local Network (LAN Access)

TrafficLens is configured to listen across all network interfaces (`0.0.0.0`), allowing smartphones, tablets, laptops, and other devices connected to the **same local Wi-Fi / LAN network** to access the dashboard in real time.

### Step-by-Step LAN Setup:

1. **Start the application** on the host machine:
   ```bash
   npm run dev
   ```

2. **Find the host machine's LAN IPv4 address**:
   - **Windows**: Open Command Prompt / PowerShell and run `ipconfig` (look for *IPv4 Address* under your active Wi-Fi adapter, e.g. `192.168.1.10` or `172.16.44.200`).
   - **macOS / Linux**: Run `ifconfig` or `ip a` (look for `inet` address under `en0` or `wlan0`).

3. **Access from any device on the same Wi-Fi**:
   Open any web browser on your phone, tablet, or secondary computer and navigate to:
   ```
   http://<LAN_IP>:5173
   ```
   *Example*: `http://192.168.1.10:5173` or `http://172.16.44.200:5173`

### 🔒 Network Flow & Proxy Architecture:

```
[ Other Phone / Tablet / Laptop on same Wi-Fi ]
                     ↓
           http://<LAN_IP>:5173
                     ↓
        [ Vite React Frontend (Port 5173, host: 0.0.0.0) ]
                     ↓ (Internal Reverse Proxy '/api')
        [ Express API Backend (Port 5000, host: 0.0.0.0) ]
```

> **Note**: The host computer must remain running and connected to the same local network. No paid external cloud or public domain is needed.

---

## 🚀 TrafficLens Production Deployment (Render)

TrafficLens is configured for zero-friction deployment to **Render** as a single-URL unified Web Service where the Express backend serves the optimized React production build.

```
                    PUBLIC INTERNET
                           ↓
             https://trafficlens.onrender.com
                           ↓
              TrafficLens Single Web Service
                           ↓
     [ Express Backend + Built React Static Assets (/dist) ]
                           ↓
     [ Relative API Endpoints: /api/traffic, /api/routes, etc. ]
```

### 📋 Render Service Specifications:

| Configuration Field | Value | Notes |
| :--- | :--- | :--- |
| **Service Type** | **Web Service** | Single unified Node.js service |
| **Environment / Runtime** | **Node** | Node 18+ or 20+ |
| **Build Command** | `npm run build` | Installs backend & frontend dependencies, builds Vite UI |
| **Start Command** | `npm start` | Launches Express server on assigned `$PORT` |
| **Health Check Path** | `/api/health` | Returns HTTP 200 OK with system status |
| **Auto-Deploy** | `Yes` (Default) | Automatically redeploys on new commits to `main` branch |

### 🛠️ Step-by-Step Render Deployment Guide:

1. **Push your code to a GitHub Repository**:
   ```bash
   git add .
   git commit -m "feat: configure TrafficLens for Render production deployment"
   git push origin main
   ```

2. **Log in to Render Dashboard**:
   - Go to [https://dashboard.render.com/](https://dashboard.render.com/)
   - Click **New +** &rarr; Select **Web Service** (or use **Blueprint** with the included `render.yaml`).

3. **Connect Your GitHub Repository**:
   - Select your repository containing the TrafficLens codebase.

4. **Configure the Service Settings**:
   - **Name**: `trafficlens` *(or your preferred name)*
   - **Region**: Closest to your location (e.g. *Singapore / Frankfurt / Oregon*)
   - **Branch**: `main`
   - **Runtime**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`

5. **Advanced Settings (Optional)**:
   - **Health Check Path**: `/api/health`
   - **Environment Variables**:
     - `NODE_ENV` = `production`
     - *(Optional)* `OTD_REALTIME_API_KEY` = `your_key_here` (if using live GPS feed)

6. **Deploy**:
   - Click **Create Web Service**.
   - Render will build the frontend assets, start the backend, and provide your live public HTTPS URL:
     ```
     https://<your-service-name>.onrender.com
     ```

7. **Verify Public Deployment**:
   - Open your Render URL (e.g., `https://trafficlens.onrender.com`).
   - Confirm that the live traffic map, metrics sidebar, route planner, public transit schedules, and simulation controls function seamlessly.
   - Confirm that refreshing any sub-view loads properly via SPA fallback.
