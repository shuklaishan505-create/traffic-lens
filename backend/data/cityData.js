// Official Delhi Spatial Nodes and Environmental/Parking Dataset
// Transit routes, stops, and schedules are loaded directly from GTFS files in /backend/data/gtfs/

const CITY_HUBS = [
  { id: 'ST_RC', name: 'Rajiv Chowk / Connaught Place', lat: 28.6328, lng: 77.2197, zone: 'Central Delhi', type: 'metro_interchange' },
  { id: 'ST_KG_ISBT', name: 'Kashmere Gate ISBT & Metro Hub', lat: 28.6675, lng: 77.2285, zone: 'North-Central', type: 'interstate_bus_terminal' },
  { id: 'ST_CYBER_CITY', name: 'Cyber City DLF Phase 2 (Gurugram Corridor)', lat: 28.4950, lng: 77.0880, zone: 'South-West Corridor', type: 'tech_commercial' },
  { id: 'ST_AIRPORT_T3', name: 'Indira Gandhi International Airport (T3)', lat: 28.5562, lng: 77.0850, zone: 'West Delhi', type: 'international_airport' },
  { id: 'ST_NEHRU_PLACE', name: 'Nehru Place Bus Terminal & Tech Market', lat: 28.5492, lng: 77.2520, zone: 'South Delhi', type: 'commercial_transit' },
  { id: 'ST_ANAND_VIHAR', name: 'Anand Vihar ISBT & Railway Terminal', lat: 28.6500, lng: 77.3155, zone: 'East Delhi', type: 'interstate_hub' },
  { id: 'ST_AIIMS', name: 'AIIMS & Safdarjung Hospital Interchange', lat: 28.5672, lng: 77.2100, zone: 'South-Central', type: 'institutional_health' },
  { id: 'ST_DHAULA_KUAN', name: 'Dhaula Kuan Ring Road Flyover Junction', lat: 28.5925, lng: 77.1610, zone: 'South-West', type: 'arterial_interchange' },
  { id: 'ST_NOIDA_SEC62', name: 'Noida Sector 62 Electronic City', lat: 28.6210, lng: 77.3650, zone: 'East / NCR', type: 'it_park' },
  { id: 'ST_DELHI_UNIV', name: 'Delhi University North Campus', lat: 28.6880, lng: 77.2085, zone: 'North Delhi', type: 'education_hub' },
  { id: 'ST_OLD_DELHI', name: 'Old Delhi Railway Station (Chandni Chowk)', lat: 28.6570, lng: 77.2290, zone: 'Heritage Central', type: 'railway_hub' },
  { id: 'ST_NIZAMUDDIN', name: 'Hazrat Nizamuddin / Sarai Kale Khan', lat: 28.5880, lng: 77.2535, zone: 'South-East', type: 'interstate_transit' }
];

const ROAD_SEGMENTS = [
  {
    id: 'seg_ring_road',
    name: 'Mahatma Gandhi Ring Road (Dhaula Kuan ⇄ AIIMS ⇄ Lajpat Nagar)',
    from: 'ST_DHAULA_KUAN',
    to: 'ST_AIIMS',
    distanceKm: 9.2,
    baseFreeFlowSpeed: 55,
    currentSpeed: 24,
    congestionIndex: 76,
    status: 'Heavy',
    pathCoordinates: [
      [28.5925, 77.1610],
      [28.5780, 77.1850],
      [28.5672, 77.2100],
      [28.5700, 77.2395]
    ]
  },
  {
    id: 'seg_nh48_airport',
    name: 'NH-48 Airport Expressway (Dhaula Kuan ⇄ IGI Airport ⇄ Cyber City)',
    from: 'ST_DHAULA_KUAN',
    to: 'ST_AIRPORT_T3',
    distanceKm: 14.5,
    baseFreeFlowSpeed: 70,
    currentSpeed: 38,
    congestionIndex: 48,
    status: 'Moderate',
    pathCoordinates: [
      [28.5925, 77.1610],
      [28.5750, 77.1250],
      [28.5562, 77.0850],
      [28.4950, 77.0880]
    ]
  },
  {
    id: 'seg_barapullah',
    name: 'Barapullah Elevated Corridor (Sarai Kale Khan ⇄ INA / AIIMS)',
    from: 'ST_NIZAMUDDIN',
    to: 'ST_AIIMS',
    distanceKm: 6.8,
    baseFreeFlowSpeed: 65,
    currentSpeed: 50,
    congestionIndex: 28,
    status: 'Low',
    pathCoordinates: [
      [28.5880, 77.2535],
      [28.5790, 77.2350],
      [28.5672, 77.2100]
    ]
  },
  {
    id: 'seg_vikas_marg',
    name: 'Vikas Marg Expressway (ITO ⇄ Anand Vihar ISBT)',
    from: 'ST_RC',
    to: 'ST_ANAND_VIHAR',
    distanceKm: 11.4,
    baseFreeFlowSpeed: 50,
    currentSpeed: 22,
    congestionIndex: 72,
    status: 'Heavy',
    pathCoordinates: [
      [28.6328, 77.2197],
      [28.6290, 77.2410],
      [28.6380, 77.2800],
      [28.6500, 77.3155]
    ]
  },
  {
    id: 'seg_outer_ring_nehru',
    name: 'Outer Ring Road (Nehru Place ⇄ IIT Flyover ⇄ Hauz Khas)',
    from: 'ST_NEHRU_PLACE',
    to: 'ST_HAUZ_KHAS',
    distanceKm: 5.6,
    baseFreeFlowSpeed: 55,
    currentSpeed: 36,
    congestionIndex: 35,
    status: 'Low',
    pathCoordinates: [
      [28.5492, 77.2520],
      [28.5460, 77.2280],
      [28.5435, 77.2065]
    ]
  }
];

const INITIAL_AQI_STATIONS = [
  {
    id: 'aqi_ito',
    name: 'ITO Central Air Quality Station',
    lat: 28.6290,
    lng: 77.2410,
    aqi: 185,
    pm25: 92.5,
    pm10: 165.0,
    no2: 68.0,
    co2: 495,
    so2: 18.5,
    o3: 42.0,
    status: 'Unhealthy for Sensitive Groups',
    categoryColor: '#ea580c',
    primaryPollutant: 'PM2.5',
    lastUpdated: 'Just now'
  },
  {
    id: 'aqi_anand_vihar',
    name: 'Anand Vihar DPCC Monitoring Station',
    lat: 28.6500,
    lng: 77.3155,
    aqi: 245,
    pm25: 142.0,
    pm10: 228.0,
    no2: 84.0,
    co2: 540,
    so2: 24.0,
    o3: 48.0,
    status: 'Unhealthy',
    categoryColor: '#ef4444',
    primaryPollutant: 'PM2.5 / PM10',
    lastUpdated: 'Just now'
  },
  {
    id: 'aqi_nehru_place',
    name: 'Nehru Place South Corridor Station',
    lat: 28.5492,
    lng: 77.2520,
    aqi: 135,
    pm25: 58.0,
    pm10: 110.0,
    no2: 44.0,
    co2: 440,
    so2: 12.0,
    o3: 35.0,
    status: 'Moderate',
    categoryColor: '#f59e0b',
    primaryPollutant: 'PM2.5',
    lastUpdated: 'Just now'
  },
  {
    id: 'aqi_igi_airport',
    name: 'IGI Airport Terminal 3 Weather Station',
    lat: 28.5562,
    lng: 77.0850,
    aqi: 115,
    pm25: 48.0,
    pm10: 92.0,
    no2: 36.0,
    co2: 420,
    so2: 10.5,
    o3: 30.0,
    status: 'Moderate',
    categoryColor: '#f59e0b',
    primaryPollutant: 'PM10',
    lastUpdated: 'Just now'
  },
  {
    id: 'aqi_lodhi_road',
    name: 'Lodhi Garden Green Eco Station',
    lat: 28.5900,
    lng: 77.2200,
    aqi: 62,
    pm25: 22.0,
    pm10: 48.0,
    no2: 16.0,
    co2: 390,
    so2: 6.0,
    o3: 25.0,
    status: 'Good',
    categoryColor: '#10b981',
    primaryPollutant: 'Ozone',
    lastUpdated: 'Just now'
  }
];

const INITIAL_PARKING_HUBS = [
  {
    id: 'park_shivaji_stadium',
    name: 'Shivaji Stadium Underground Automated Parking',
    hubId: 'ST_SHIVAJI',
    lat: 28.6295,
    lng: 77.2120,
    totalSpaces: 650,
    availableSpaces: 142,
    occupiedSpaces: 508,
    evChargersTotal: 45,
    evChargersAvailable: 16,
    hourlyRateINR: 30,
    status: 'Available (78% Full)',
    securityLevel: 'Automated Multi-Deck Plate Reader'
  },
  {
    id: 'park_nehru_place',
    name: 'Nehru Place Commercial Multi-Level Parking',
    hubId: 'ST_NEHRU_PLACE',
    lat: 28.5492,
    lng: 77.2520,
    totalSpaces: 800,
    availableSpaces: 98,
    occupiedSpaces: 702,
    evChargersTotal: 50,
    evChargersAvailable: 8,
    hourlyRateINR: 40,
    status: 'Near Capacity (88% Full)',
    securityLevel: 'CCTV & FastTag Barrier'
  },
  {
    id: 'park_airport_t3',
    name: 'IGI Airport Terminal 3 Multi-Level Car Park (MLCP)',
    hubId: 'ST_AIRPORT_T3',
    lat: 28.5562,
    lng: 77.0850,
    totalSpaces: 1200,
    availableSpaces: 540,
    occupiedSpaces: 660,
    evChargersTotal: 80,
    evChargersAvailable: 42,
    hourlyRateINR: 100,
    status: 'Ample Spaces (55% Full)',
    securityLevel: 'Covered + Direct Aerocity Skywalk'
  },
  {
    id: 'park_anand_vihar',
    name: 'Anand Vihar Intermodal Hub Parking',
    hubId: 'ST_ANAND_VIHAR',
    lat: 28.6500,
    lng: 77.3155,
    totalSpaces: 500,
    availableSpaces: 185,
    occupiedSpaces: 315,
    evChargersTotal: 30,
    evChargersAvailable: 12,
    hourlyRateINR: 20,
    status: 'Available (63% Full)',
    securityLevel: 'Smart QR Entry'
  },
  {
    id: 'park_kashmere_gate',
    name: 'Kashmere Gate Metro Parking Lot',
    hubId: 'ST_KG_ISBT',
    lat: 28.6675,
    lng: 77.2285,
    totalSpaces: 400,
    availableSpaces: 74,
    occupiedSpaces: 326,
    evChargersTotal: 25,
    evChargersAvailable: 5,
    hourlyRateINR: 30,
    status: 'Busy (82% Full)',
    securityLevel: '24/7 Monitored'
  }
];

const INITIAL_INCIDENTS = [
  {
    id: 'inc_ring_road_1',
    title: 'Commercial Truck Breakdown on Ring Road',
    location: 'Mahatma Gandhi Ring Road near Moti Bagh Flyover',
    lat: 28.5820,
    lng: 77.1700,
    severity: 'High',
    type: 'accident',
    reportedAgo: '16 min ago',
    expectedDelayMins: 22,
    status: 'Traffic Police on Scene',
    advisory: 'Right 2 lanes blocked. Take Barapullah Elevated Road or Magenta Metro Line to bypass delay.',
    isClearing: false
  },
  {
    id: 'inc_anand_vihar_aqi',
    title: 'Air Quality Sensor Advisory Alert',
    location: 'Anand Vihar ISBT Sector',
    lat: 28.6500,
    lng: 77.3155,
    severity: 'Medium',
    type: 'pollution',
    reportedAgo: '25 min ago',
    expectedDelayMins: 0,
    status: 'Active Advisory',
    advisory: 'Local AQI reached 245. Commuters advised to travel via AC Electric Buses (DTC) or Blue Line Metro.',
    isClearing: false
  }
];

const HISTORICAL_HOURLY_DATA = [
  { hour: '06:00', trafficIndex: 28, avgSpeed: 52, aqi: 85, publicTransitLoad: 35 },
  { hour: '07:00', trafficIndex: 45, avgSpeed: 44, aqi: 110, publicTransitLoad: 60 },
  { hour: '08:00', trafficIndex: 82, avgSpeed: 24, aqi: 165, publicTransitLoad: 92 },
  { hour: '09:00', trafficIndex: 94, avgSpeed: 18, aqi: 198, publicTransitLoad: 98 },
  { hour: '10:00', trafficIndex: 86, avgSpeed: 22, aqi: 185, publicTransitLoad: 88 },
  { hour: '11:00', trafficIndex: 62, avgSpeed: 34, aqi: 152, publicTransitLoad: 65 },
  { hour: '12:00', trafficIndex: 54, avgSpeed: 38, aqi: 140, publicTransitLoad: 55 },
  { hour: '13:00', trafficIndex: 50, avgSpeed: 42, aqi: 132, publicTransitLoad: 50 },
  { hour: '14:00', trafficIndex: 56, avgSpeed: 39, aqi: 138, publicTransitLoad: 58 },
  { hour: '15:00', trafficIndex: 66, avgSpeed: 32, aqi: 155, publicTransitLoad: 70 },
  { hour: '16:00', trafficIndex: 80, avgSpeed: 26, aqi: 178, publicTransitLoad: 86 },
  { hour: '17:00', trafficIndex: 92, avgSpeed: 19, aqi: 205, publicTransitLoad: 96 },
  { hour: '18:00', trafficIndex: 96, avgSpeed: 16, aqi: 228, publicTransitLoad: 99 },
  { hour: '19:00', trafficIndex: 88, avgSpeed: 20, aqi: 210, publicTransitLoad: 90 },
  { hour: '20:00', trafficIndex: 70, avgSpeed: 28, aqi: 180, publicTransitLoad: 75 },
  { hour: '21:00', trafficIndex: 48, avgSpeed: 42, aqi: 145, publicTransitLoad: 50 }
];

module.exports = {
  CITY_HUBS,
  ROAD_SEGMENTS,
  INITIAL_AQI_STATIONS,
  INITIAL_PARKING_HUBS,
  INITIAL_INCIDENTS,
  HISTORICAL_HOURLY_DATA
};
