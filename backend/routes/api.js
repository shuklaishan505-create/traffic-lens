const express = require('express');
const router = express.Router();

const { CITY_HUBS } = require('../data/cityData');
const gtfsService = require('../services/gtfsService');
const realtimeTransitService = require('../services/realtimeTransitService');
const simulationEngine = require('../services/simulationService');
const { calculateRoutes } = require('../services/routeService');
const { generateTrafficPredictions } = require('../services/predictionService');
const { generateSmartRecommendations } = require('../services/recommendationService');

// System Health & Data Policy Status
router.get('/health', (req, res) => {
  const realtimeStatus = realtimeTransitService.getStatus();
  res.json({
    status: 'online',
    systemName: 'TrafficLens - Real-Time Traffic Intelligence & Decision-Support Platform',
    refinedProblemStatement: 'Address rising traffic congestion and transportation-related pollution through smarter, integrated transportation ecosystems that improve route efficiency, public transit reliability, parking accessibility, and real-time commuter decision-making across public and private transport.',
    environment: 'Delhi NCR Urban Mobility Control Grid',
    systemType: 'Commuter Decision-Support Ecosystem (Not a direct physical signal/fleet controller)',
    scopeBoundaryNotice: 'TrafficLens provides multi-criteria route optimization, predictive traffic analysis, and transit schedules to empower commuter decision-making. It does not directly manipulate physical traffic signals, road infrastructure, or real public vehicles.',
    dataSourcePolicy: {
      publicTransit: 'Official Delhi Open Transit Data (OTD) GTFS Static Dataset',
      otdPlatformUrl: 'https://otd.delhi.gov.in/',
      stopTimesNotice: 'Approximate schedule estimates per official OTD specifications.',
      realtimeTracking: realtimeStatus.message
    },
    gtfsStats: gtfsService.getGTFSStats(),
    timestamp: new Date().toISOString()
  });
});

// Data Sources Breakdown
router.get('/data-sources', (req, res) => {
  const realtimeStatus = realtimeTransitService.getStatus();
  res.json({
    success: true,
    sources: [
      {
        category: 'Public Transit (Buses & Metro)',
        provider: 'Delhi Open Transit Data (OTD) Platform',
        url: 'https://otd.delhi.gov.in/',
        type: 'REAL_STATIC_GTFS',
        filesUsed: ['agency.txt', 'calendar.txt', 'stops.txt', 'routes.txt', 'trips.txt', 'stop_times.txt'],
        status: 'Active (Loaded from GTFS Repository)',
        isReal: true,
        disclaimer: 'Stop times are approximate schedule estimates generated assuming standard transit velocity.'
      },
      {
        category: 'Live Real-Time GPS Tracking',
        provider: 'Delhi OTD Real-Time VehiclePositions Feed',
        url: 'https://otd.delhi.gov.in/data/realtime/',
        type: 'AUTHENTICATED_REST_PROTOBUF',
        status: realtimeStatus.isLiveConnected ? 'Connected via Authorized Key' : 'Not Connected (Fallback to GTFS Schedules)',
        isReal: realtimeStatus.isLiveConnected,
        disclaimer: 'Real-time vehicle telemetry requires authorized private API key in OTD_REALTIME_API_KEY env var.'
      },
      {
        category: 'City GIS Mapping & Tiles',
        provider: 'OpenStreetMap (OSM) via Leaflet.js',
        url: 'https://www.openstreetmap.org/',
        type: 'OPEN_MAP_DATA',
        status: 'Active (Free Open-Source GIS)',
        isReal: true,
        disclaimer: 'Zero paid API keys required for map rendering.'
      },
      {
        category: 'Air Quality Sensor Matrix (AQI)',
        provider: 'Simulated Environmental DPCC/CPCB Sensor Model',
        type: 'SIMULATED_SENSOR_MATRIX',
        status: 'Active (Prototype Environmental State Engine)',
        isReal: false,
        disclaimer: 'Mathematical prototype modeling for smart-city response evaluation.'
      },
      {
        category: 'Smart Parking Garages',
        provider: 'Simulated IoT Multi-Deck Garage Sensors',
        type: 'SIMULATED_IOT_GRID',
        status: 'Active (Local In-Memory Reservation Engine)',
        isReal: false,
        disclaimer: 'Simulated bay vacancy and digital QR pass generation.'
      }
    ]
  });
});

// City Hubs / Landmarks
router.get('/hubs', (req, res) => {
  res.json({
    success: true,
    total: CITY_HUBS.length,
    hubs: CITY_HUBS
  });
});

// 1. Traffic API
router.get('/traffic', (req, res) => {
  const state = simulationEngine.getCityState();
  res.json({
    success: true,
    congestionIndex: state.traffic.cityCongestionIndex,
    averageSpeedKmH: state.traffic.averageCitySpeedKmH,
    commuteDelay: state.traffic.commuteDelayIndex,
    totalActiveVehicles: state.traffic.totalActiveVehicles,
    roadSegments: state.traffic.roadSegments,
    activeScenario: state.activeScenario
  });
});

// 2. Air Quality / AQI API
router.get('/air-quality', (req, res) => {
  const state = simulationEngine.getCityState();
  res.json({
    success: true,
    cityAverageAQI: state.aqi.cityAverageAQI,
    category: state.aqi.category,
    primaryPollutant: state.aqi.primaryPollutant,
    stations: state.aqi.stations,
    historicalTrends: state.aqi.historical
  });
});

// 3. Public Transport API (Derived from Real GTFS Data)
router.get('/public-transport', (req, res) => {
  const state = simulationEngine.getCityState();
  const gtfsStats = gtfsService.getGTFSStats();

  res.json({
    success: true,
    dataSource: 'Delhi Open Transit Data (OTD) GTFS Static Dataset',
    sourceUrl: 'https://otd.delhi.gov.in/',
    dataPolicyNotice: 'Routes, stops, and schedules are REAL GTFS data. Vehicle occupancy and congestion delays are SIMULATED telemetry.',
    buses: state.transit.buses,
    metros: state.transit.metros,
    totalActiveFleet: state.transit.buses.length + state.transit.metros.length,
    evFleetPercentage: '60%',
    onTimeRate: '88%',
    gtfsStats: gtfsStats,
    realtimeTelemetryStatus: realtimeTransitService.getStatus()
  });
});

// Specific GTFS Public Transport Endpoints
router.get('/public-transport/routes', (req, res) => {
  const routes = gtfsService.getAllRoutes();
  res.json({
    success: true,
    dataSource: 'Delhi Open Transit Data (OTD) - routes.txt',
    totalRoutes: routes.length,
    routes: routes
  });
});

router.get('/public-transport/stops', (req, res) => {
  const stops = gtfsService.getAllStops();
  res.json({
    success: true,
    dataSource: 'Delhi Open Transit Data (OTD) - stops.txt',
    totalStops: stops.length,
    stops: stops
  });
});

router.get('/public-transport/routes/:routeId', (req, res) => {
  const route = gtfsService.getRouteById(req.params.routeId);
  if (!route) {
    return res.status(404).json({ success: false, message: `Route not found: ${req.params.routeId}` });
  }
  res.json({
    success: true,
    dataSource: 'Delhi Open Transit Data (OTD)',
    route: route
  });
});

router.get('/public-transport/stops/:stopId', (req, res) => {
  const stop = gtfsService.getStopById(req.params.stopId);
  if (!stop) {
    return res.status(404).json({ success: false, message: `Stop not found: ${req.params.stopId}` });
  }
  res.json({
    success: true,
    dataSource: 'Delhi Open Transit Data (OTD)',
    stop: stop
  });
});

router.get('/public-transport/search', (req, res) => {
  const query = req.query.q || '';
  const matchingRoutes = gtfsService.searchRoutes(query);
  const matchingStops = gtfsService.searchStops(query);

  res.json({
    success: true,
    query: query,
    totalRoutesFound: matchingRoutes.length,
    totalStopsFound: matchingStops.length,
    routes: matchingRoutes,
    stops: matchingStops
  });
});

router.get('/public-transport/upcoming', (req, res) => {
  const stopId = req.query.stopId;
  if (!stopId) {
    return res.status(400).json({ success: false, message: 'stopId query parameter is required' });
  }
  const stop = gtfsService.getStopById(stopId);
  const services = gtfsService.getUpcomingScheduledServices(stopId);

  res.json({
    success: true,
    stop: stop ? { id: stop.stop_id, name: stop.stop_name, lat: stop.stop_lat, lon: stop.stop_lon } : null,
    totalUpcoming: services.length,
    disclaimer: 'Scheduled arrival/departure times are approximate estimates per OTD specifications.',
    services: services
  });
});

// 4. Smart Parking API
router.get('/parking', (req, res) => {
  const state = simulationEngine.getCityState();
  const totalSpots = state.parking.reduce((sum, p) => sum + p.totalSpaces, 0);
  const availSpots = state.parking.reduce((sum, p) => sum + p.availableSpaces, 0);
  const occupiedSpots = totalSpots - availSpots;
  const evTotal = state.parking.reduce((sum, p) => sum + p.evChargersTotal, 0);
  const evAvail = state.parking.reduce((sum, p) => sum + p.evChargersAvailable, 0);

  res.json({
    success: true,
    hubs: state.parking,
    summary: {
      totalCapacity: totalSpots,
      availableSpaces: availSpots,
      occupiedSpaces: occupiedSpots,
      occupancyPercentage: Math.round((occupiedSpots / totalSpots) * 100),
      evChargersTotal: evTotal,
      evChargersAvailable: evAvail
    }
  });
});

router.post('/parking/reserve', (req, res) => {
  const { hubId } = req.body;
  if (!hubId) {
    return res.status(400).json({ success: false, message: 'Parking hubId is required' });
  }
  const result = simulationEngine.reserveParkingSpot(hubId);
  res.json(result);
});

// 5. Smart Route Recommendation API
router.post('/routes', (req, res) => {
  const { origin = 'ST_RC', destination = 'ST_CYBER_CITY', mode = 'all' } = req.body;
  const state = simulationEngine.getCityState();
  const trafficMultiplier = state.traffic.cityCongestionIndex / 60;

  const routePlan = calculateRoutes({
    originId: origin,
    destId: destination,
    preferredMode: mode,
    trafficMultiplier: trafficMultiplier
  });

  res.json({
    success: true,
    origin: routePlan.origin,
    destination: routePlan.destination,
    recommendedRouteId: routePlan.recommendedRoute?.id,
    recommendedRoute: routePlan.recommendedRoute,
    routes: routePlan.routes,
    modeComparison: routePlan.comparison,
    gtfsAttribution: routePlan.gtfsAttribution,
    scoringWeights: {
      travelTimeWeight: '40%',
      trafficCongestionWeight: '25%',
      co2EmissionWeight: '20%',
      costWeight: '15%',
      formula: 'Smart Score = 100 - (0.40 * normTime + 0.25 * normTraffic + 0.20 * normCO2 + 0.15 * normCost)'
    }
  });
});

// 6. Dynamic Recommendations API
router.get('/recommendation', (req, res) => {
  const state = simulationEngine.getCityState();
  const recommendations = generateSmartRecommendations(state);
  res.json({
    success: true,
    totalRecommendations: recommendations.length,
    recommendations: recommendations
  });
});

// 7. Incident & Emergency Alerts API
router.get('/alerts', (req, res) => {
  const state = simulationEngine.getCityState();
  res.json({
    success: true,
    totalAlerts: state.incidents.length,
    alerts: state.incidents
  });
});

router.post('/alerts', (req, res) => {
  const newIncident = simulationEngine.addCustomIncident(req.body);
  res.json({
    success: true,
    message: 'Hazard report registered into Smart City Dispatch',
    alert: newIncident
  });
});

// 8. AI Traffic Prediction API
router.get('/prediction', (req, res) => {
  const state = simulationEngine.getCityState();
  const predictions = generateTrafficPredictions(state.traffic.cityCongestionIndex, state.activeScenario);
  res.json({
    success: true,
    predictions: predictions
  });
});

// 9. Simulation Trigger Endpoint
router.post('/simulate', (req, res) => {
  const { scenario = 'normal', tick = false } = req.body;

  if (tick) {
    simulationEngine.tickSimulation();
  } else {
    simulationEngine.setScenario(scenario);
  }

  const updatedState = simulationEngine.getCityState();
  const recommendations = generateSmartRecommendations(updatedState);

  res.json({
    success: true,
    message: `Simulation scenario activated: ${scenario}`,
    scenario: updatedState.activeScenario,
    description: updatedState.scenarioDescription,
    cityState: updatedState,
    recommendations: recommendations
  });
});

// 10. Problems We Solve Matrix & Decision-Support Ecosystem Scope
router.get('/problems-solved', (req, res) => {
  res.json({
    success: true,
    refinedProblemStatement: 'Address rising traffic congestion and transportation-related pollution through smarter, integrated transportation ecosystems that improve route efficiency, public transit reliability, parking accessibility, and real-time commuter decision-making across public and private transport.',
    coreConcept: 'TrafficLens is designed as an intelligent decision-support ecosystem rather than merely a navigation application.',
    decisionSupportFlow: [
      { step: 1, name: 'Commuter Input', desc: 'Origin, Destination, Travel Preferences & Urgency' },
      { step: 2, name: 'Transportation Data Ingestion', desc: 'Real Delhi OTD GTFS Static Schedules + Road Sensor Telemetry' },
      { step: 3, name: 'Integrated Layer Analysis', desc: 'Traffic + Public Transit + Air Quality (AQI) + Smart Parking + Incident Hazards' },
      { step: 4, name: 'Temporal Congestion Prediction', desc: 'Time-series forecasting for Current, +15 min, +30 min, and +60 min horizons' },
      { step: 5, name: 'Multi-Criteria Route Evaluation', desc: 'Normalized Smart Score = 100 - (0.40*Time + 0.25*Traffic + 0.20*CO2 + 0.15*Cost)' },
      { step: 6, name: 'Proactive Smart Recommendation', desc: 'Highest overall utility selection (e.g. Metro/Multi-Modal over gridlocked Car)' },
      { step: 7, name: 'Optimized Commute Outcome', desc: 'Faster + More Efficient + More Sustainable Journey' }
    ],
    scopeBoundary: {
      isDecisionSupport: true,
      directSignalControl: false,
      directFleetDispatch: false,
      disclaimer: 'TrafficLens is a smart transportation decision-support platform for commuters and urban authorities. The current prototype does not directly manipulate physical traffic signals, road infrastructure, or real public transport vehicles. Future real-world deployments may interface with IoT smart-city networks and city traffic control infrastructure.'
    },
    problemCategories: [
      {
        id: 'cat_traffic_congestion',
        name: 'Traffic Congestion',
        icon: 'Car',
        color: '#f97316',
        targetedProblems: [
          'Problem 1: Traffic congestion and unpredictable travel times',
          'Problem 9: Lack of predictive information about upcoming congestion'
        ],
        traditionalPain: 'Uncoordinated private vehicles surge onto arterial highways during peak hours, causing widespread gridlock and unexpected traffic jams.',
        ecosystemSolution: 'Real-time road congestion monitoring combined with temporal horizon forecasting (+15m, +30m, +60m) that actively diverts commuters toward dedicated bus lanes and metro corridors.',
        impactMetric: '35% Arterial Congestion Relief'
      },
      {
        id: 'cat_pollution',
        name: 'Pollution',
        icon: 'Wind',
        color: '#10b981',
        targetedProblems: [
          'Problem 2: Increasing vehicle emissions and transportation-related pollution',
          'Problem 12: Limited ability for commuters to make proactive and sustainable travel decisions'
        ],
        traditionalPain: 'Vehicular tailpipe emissions are a primary source of dangerous PM2.5 and NO2 smog spikes, with commuters unaware of the carbon footprint of their transit choices.',
        ecosystemSolution: 'Integrated environmental air quality (AQI) monitoring and trip carbon footprint estimators that prioritize zero-emission walking, e-bikes, and clean electric public transit.',
        impactMetric: '78% Carbon Emission Reduction'
      },
      {
        id: 'cat_travel_time',
        name: 'Unpredictable Travel Time',
        icon: 'Clock',
        color: '#eab308',
        targetedProblems: [
          'Problem 1: Traffic congestion and unpredictable travel times',
          'Problem 8: Sudden traffic disruptions caused by accidents, roadblocks, weather, or other incidents',
          'Problem 9: Lack of predictive information about upcoming congestion'
        ],
        traditionalPain: 'Commuters leave on fixed schedules without knowing whether traffic will spike or ease during their journey, resulting in frequent missed appointments.',
        ecosystemSolution: 'Temporal mathematical projection horizons (+15m, +30m, +60m) and dynamic optimal departure window advice that identify the best time to begin travel.',
        impactMetric: '18-25 Min Saved per Trip'
      },
      {
        id: 'cat_transit_inefficiency',
        name: 'Public Transit Inefficiency',
        icon: 'Bus',
        color: '#06b6d4',
        targetedProblems: [
          'Problem 5: Public transit delays and overcrowding',
          'Problem 6: Lack of convenient transit information'
        ],
        traditionalPain: 'Commuters avoid buses and metro systems due to lack of verified timetables, uncertain stop locations, and fear of overcrowding.',
        ecosystemSolution: 'Direct integration with official Delhi Open Transit Data (OTD) GTFS static repository (routes, stops, timetables, trips) paired with crowd occupancy indicators.',
        impactMetric: 'Verified Official OTD GTFS'
      },
      {
        id: 'cat_parking_problems',
        name: 'Parking Problems',
        icon: 'SquareParking',
        color: '#a855f7',
        targetedProblems: [
          'Problem 7: Parking availability and parking-search inefficiency'
        ],
        traditionalPain: 'Drivers circle congested commercial and transit hubs for 15-25 minutes searching for available parking, burning extra fuel and adding to local gridlock.',
        ecosystemSolution: 'Smart IoT Parking Hub Navigator displaying real-time vacancies, open EV chargers, tariff information, and advance digital QR reservation passes.',
        impactMetric: 'Zero Parking Circling Time'
      },
      {
        id: 'cat_incident_disruptions',
        name: 'Incident Disruptions',
        icon: 'AlertTriangle',
        color: '#ef4444',
        targetedProblems: [
          'Problem 8: Sudden traffic disruptions caused by accidents, roadblocks, weather, or other incidents'
        ],
        traditionalPain: 'Road hazards, sudden collisions, waterlogging, or emergency closures cause stationary bottlenecks with no advance commuter warning.',
        ecosystemSolution: 'Instant incident alert feed and citizen hazard reporting system that automatically recalibrates multi-modal routes to bypass affected corridors.',
        impactMetric: 'Real-Time Hazard Rerouting'
      },
      {
        id: 'cat_route_selection',
        name: 'Poor Route Selection',
        icon: 'TrendingUp',
        color: '#3b82f6',
        targetedProblems: [
          'Problem 3: Difficulty choosing the most efficient route',
          'Problem 10: Difficulty comparing transportation options based on time, cost, traffic and environmental impact'
        ],
        traditionalPain: 'Traditional navigation tools focus solely on raw travel time, frequently funneling drivers into congested toll highways with high emissions and fuel cost.',
        ecosystemSolution: 'Multi-criteria Smart Score algorithm weighting Travel Time (40%), Traffic Congestion (25%), CO2 Emissions (20%), and Cost (15%) to crown the truly optimal journey.',
        impactMetric: 'Holistic Utility Scoring'
      },
      {
        id: 'cat_multimodal_coordination',
        name: 'Lack of Multi-Modal Coordination',
        icon: 'Layers',
        color: '#6366f1',
        targetedProblems: [
          'Problem 4: Lack of coordination between public and private transportation',
          'Problem 11: Lack of convenient multi-modal journey planning',
          'Problem 12: Limited ability for commuters to make proactive and sustainable travel decisions'
        ],
        traditionalPain: 'Public transit, shared micro-mobility, and private travel operate in disconnected silos with zero first-mile and last-mile synchronization.',
        ecosystemSolution: 'Seamless Multi-Modal Journey Planner uniting Shared E-Bikes, DMRC Metro, and Covered Skywalks into one synchronized, cost-effective trip.',
        impactMetric: 'Synchronized First/Last Mile'
      }
    ]
  });
});

module.exports = router;
