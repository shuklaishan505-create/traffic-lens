import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import DemoBanner from './components/DemoBanner';
import SimulationBar from './components/SimulationBar';
import DashboardView from './components/DashboardView';
import RoutePlannerView from './components/RoutePlannerView';
import MultiModalView from './components/MultiModalView';
import AirQualityView from './components/AirQualityView';
import PublicTransitView from './components/PublicTransitView';
import SmartParkingView from './components/SmartParkingView';
import TrafficPredictionView from './components/TrafficPredictionView';
import IncidentsView from './components/IncidentsView';
import ProblemsSolvedView from './components/ProblemsSolvedView';
import ToastNotification from './components/ToastNotification';
import DataSourcesModal from './components/DataSourcesModal';
import {
  fetchHealth,
  fetchCityHubs,
  fetchTrafficData,
  fetchAirQualityData,
  fetchPublicTransitData,
  fetchParkingData,
  fetchRecommendations,
  fetchAlerts,
  triggerSimulation
} from './services/api';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [cityState, setCityState] = useState(null);
  const [cityHubs, setCityHubs] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [isAutoSimulating, setIsAutoSimulating] = useState(true);
  const [isSimulating, setIsSimulating] = useState(false);
  const [toast, setToast] = useState(null);
  const [showDataSourcesModal, setShowDataSourcesModal] = useState(false);

  // Initial Data Fetch
  const loadInitialData = async () => {
    try {
      const [hubsRes, trafficRes, aqiRes, transitRes, parkingRes, recRes, alertsRes] = await Promise.all([
        fetchCityHubs(),
        fetchTrafficData(),
        fetchAirQualityData(),
        fetchPublicTransitData(),
        fetchParkingData(),
        fetchRecommendations(),
        fetchAlerts()
      ]);

      if (hubsRes.success) setCityHubs(hubsRes.hubs);
      if (recRes.success) setRecommendations(recRes.recommendations);

      setCityState({
        activeScenario: trafficRes.activeScenario || 'normal',
        scenarioDescription: 'Baseline City Flow - Steady traffic and regular transit schedule',
        simulationTick: 0,
        overallHealthScore: 78,
        traffic: {
          cityCongestionIndex: trafficRes.congestionIndex,
          averageCitySpeedKmH: trafficRes.averageSpeedKmH,
          commuteDelayIndex: trafficRes.commuteDelay,
          totalActiveVehicles: trafficRes.totalActiveVehicles,
          roadSegments: trafficRes.roadSegments
        },
        aqi: {
          cityAverageAQI: aqiRes.cityAverageAQI,
          category: aqiRes.category,
          primaryPollutant: aqiRes.primaryPollutant,
          stations: aqiRes.stations,
          historical: aqiRes.historicalTrends
        },
        transit: {
          buses: transitRes.buses,
          metros: transitRes.metros
        },
        parking: parkingRes.hubs,
        incidents: alertsRes.alerts
      });
    } catch (err) {
      console.error('Failed to load initial city state', err);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Background auto-simulation poller
  useEffect(() => {
    if (!isAutoSimulating) return;

    const interval = setInterval(async () => {
      try {
        const [trafficRes, aqiRes, transitRes, parkingRes, alertsRes] = await Promise.all([
          fetchTrafficData(),
          fetchAirQualityData(),
          fetchPublicTransitData(),
          fetchParkingData(),
          fetchAlerts()
        ]);

        setCityState(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            traffic: {
              ...prev.traffic,
              cityCongestionIndex: trafficRes.congestionIndex,
              averageCitySpeedKmH: trafficRes.averageSpeedKmH,
              commuteDelayIndex: trafficRes.commuteDelay,
              roadSegments: trafficRes.roadSegments
            },
            aqi: {
              ...prev.aqi,
              cityAverageAQI: aqiRes.cityAverageAQI,
              stations: aqiRes.stations
            },
            transit: {
              buses: transitRes.buses,
              metros: transitRes.metros
            },
            parking: parkingRes.hubs,
            incidents: alertsRes.alerts,
            simulationTick: (prev.simulationTick || 0) + 1
          };
        });
      } catch (e) {
        // quiet catch
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [isAutoSimulating]);

  // Trigger full scenario shift
  const handleTriggerScenario = async (scenarioKey) => {
    setIsSimulating(true);
    try {
      const res = await triggerSimulation(scenarioKey, false);
      if (res.success) {
        setCityState(res.cityState);
        setRecommendations(res.recommendations);

        const titles = {
          rush_hour: '🚨 Rush-Hour Congestion Spike Activated',
          heavy_rain_accident: '🌧️ Storm Hazard & Incident Dispatched',
          eco_day: '🌿 Eco Mobility Sunday Activated',
          normal: '🟢 Normal City Flow Restored'
        };

        setToast({
          type: scenarioKey === 'heavy_rain_accident' ? 'error' : scenarioKey === 'rush_hour' ? 'warning' : 'success',
          title: titles[scenarioKey] || 'Simulation Updated',
          message: res.description
        });

        setTimeout(() => setToast(null), 5000);
      }
    } catch (err) {
      console.error('Simulation trigger error', err);
    } finally {
      setIsSimulating(false);
    }
  };

  // Step simulation tick
  const handleStepSimulation = async () => {
    setIsSimulating(true);
    try {
      const res = await triggerSimulation(cityState?.activeScenario || 'normal', true);
      if (res.success) {
        setCityState(res.cityState);
        setRecommendations(res.recommendations);
        setToast({
          type: 'info',
          title: '⚡ City Telemetry Pulsed',
          message: `Simulation Step #${res.cityState?.simulationTick}: GPS transit positions & parking occupancies updated.`
        });
        setTimeout(() => setToast(null), 3000);
      }
    } catch (err) {
      console.error('Step error', err);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-black">
      {/* Top Demo Disclaimer Banner */}
      <DemoBanner
        activeScenario={cityState?.activeScenario || 'normal'}
        onTriggerScenario={handleTriggerScenario}
      />

      {/* Main App Navigation Header */}
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        cityHealthScore={cityState?.overallHealthScore || 78}
        activeScenario={cityState?.activeScenario || 'normal'}
        onOpenDataSources={() => setShowDataSourcesModal(true)}
      />

      {/* Simulation Scenario & Engine Control Bar */}
      <SimulationBar
        activeScenario={cityState?.activeScenario || 'normal'}
        scenarioDescription={cityState?.scenarioDescription || 'Baseline City Flow - Steady traffic and regular transit schedule'}
        onTriggerScenario={handleTriggerScenario}
        onStepSimulation={handleStepSimulation}
        isAutoSimulating={isAutoSimulating}
        setIsAutoSimulating={setIsAutoSimulating}
        isSimulating={isSimulating}
      />

      {/* Main Content View Switcher */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {currentView === 'dashboard' && (
          <DashboardView
            cityState={cityState}
            recommendations={recommendations}
            onNavigate={setCurrentView}
            onStepSimulation={handleStepSimulation}
            onSelectParkingHub={(hubId) => {
              setCurrentView('parking');
            }}
          />
        )}

        {currentView === 'routes' && (
          <RoutePlannerView
            cityHubs={cityHubs}
            cityState={cityState}
            onSelectRouteForMap={setSelectedRoute}
          />
        )}

        {currentView === 'multimodal' && (
          <MultiModalView
            cityState={cityState}
            cityHubs={cityHubs}
          />
        )}

        {currentView === 'aqi' && (
          <AirQualityView
            cityState={cityState}
          />
        )}

        {currentView === 'transit' && (
          <PublicTransitView
            cityState={cityState}
          />
        )}

        {currentView === 'parking' && (
          <SmartParkingView
            cityState={cityState}
            onTriggerSimulation={handleTriggerScenario}
          />
        )}

        {currentView === 'predictions' && (
          <TrafficPredictionView
            cityState={cityState}
          />
        )}

        {currentView === 'incidents' && (
          <IncidentsView
            cityState={cityState}
            onTriggerSimulation={handleTriggerScenario}
          />
        )}

        {currentView === 'problems' && (
          <ProblemsSolvedView />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800/80 py-6 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <p className="font-semibold text-slate-300">
              TrafficLens • Real-Time Traffic Intelligence & Urban Mobility Grid
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Academic & Prototype Demonstration System • Zero Paid APIs Required • 100% Local Simulation
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <button onClick={() => setShowDataSourcesModal(true)} className="text-cyan-400 font-semibold hover:underline">
              Official Data Sources (Delhi OTD)
            </button>
            <span>•</span>
            <button onClick={() => setCurrentView('problems')} className="text-slate-300 hover:text-white underline">
              Problems Solved
            </button>
          </div>
        </div>
      </footer>

      {/* Official Data Sources & Policy Modal */}
      <DataSourcesModal
        isOpen={showDataSourcesModal}
        onClose={() => setShowDataSourcesModal(false)}
      />

      {/* Floating Toast Notification */}
      <ToastNotification toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
