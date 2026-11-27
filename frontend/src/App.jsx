import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { DateRangeProvider } from './lib/DateRangeContext';
import Overview from './pages/Overview';
import Sessions from './pages/Sessions';
import SessionDetail from './pages/SessionDetail';
import Heatmaps from './pages/Heatmaps';
import EventsPage from './pages/Events';
import Settings from './pages/Settings';

export default function App() {
  return (
    <DateRangeProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Overview />} />
          <Route path="sessions" element={<Sessions />} />
          <Route path="sessions/:sessionId" element={<SessionDetail />} />
          <Route path="heatmaps" element={<Heatmaps />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </DateRangeProvider>
  );
}
