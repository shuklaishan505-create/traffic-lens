import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const fetchHealth = async () => {
  const res = await api.get('/health');
  return res.data;
};

export const fetchDataSources = async () => {
  const res = await api.get('/data-sources');
  return res.data;
};

export const fetchCityHubs = async () => {
  const res = await api.get('/hubs');
  return res.data;
};

export const fetchTrafficData = async () => {
  const res = await api.get('/traffic');
  return res.data;
};

export const fetchAirQualityData = async () => {
  const res = await api.get('/air-quality');
  return res.data;
};

export const fetchPublicTransitData = async () => {
  const res = await api.get('/public-transport');
  return res.data;
};

// GTFS specific API calls
export const fetchGTFSRoutes = async () => {
  const res = await api.get('/public-transport/routes');
  return res.data;
};

export const fetchGTFSStops = async () => {
  const res = await api.get('/public-transport/stops');
  return res.data;
};

export const fetchGTFSRouteDetails = async (routeId) => {
  const res = await api.get(`/public-transport/routes/${routeId}`);
  return res.data;
};

export const fetchGTFSStopDetails = async (stopId) => {
  const res = await api.get(`/public-transport/stops/${stopId}`);
  return res.data;
};

export const searchGTFS = async (query) => {
  const res = await api.get(`/public-transport/search?q=${encodeURIComponent(query)}`);
  return res.data;
};

export const fetchUpcomingServices = async (stopId) => {
  const res = await api.get(`/public-transport/upcoming?stopId=${encodeURIComponent(stopId)}`);
  return res.data;
};

export const fetchParkingData = async () => {
  const res = await api.get('/parking');
  return res.data;
};

export const reserveParkingSpot = async (hubId) => {
  const res = await api.post('/parking/reserve', { hubId });
  return res.data;
};

export const fetchRouteOptions = async (origin, destination, mode = 'all') => {
  const res = await api.post('/routes', { origin, destination, mode });
  return res.data;
};

export const fetchRecommendations = async () => {
  const res = await api.get('/recommendation');
  return res.data;
};

export const fetchAlerts = async () => {
  const res = await api.get('/alerts');
  return res.data;
};

export const submitIncident = async (incidentData) => {
  const res = await api.post('/alerts', incidentData);
  return res.data;
};

export const fetchTrafficPredictions = async () => {
  const res = await api.get('/prediction');
  return res.data;
};

export const triggerSimulation = async (scenario = 'normal', tick = false) => {
  const res = await api.post('/simulate', { scenario, tick });
  return res.data;
};

export const fetchProblemsSolved = async () => {
  const res = await api.get('/problems-solved');
  return res.data;
};

export default api;
