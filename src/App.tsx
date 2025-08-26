import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import AddField from './pages/AddField';
import FieldDetail from './pages/FieldDetail';
import Weather from './pages/Weather';
import Settings from './pages/Settings';

function App() {
  return (
    <AppProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/add-field" element={<AddField />} />
          <Route path="/field/:id" element={<FieldDetail />} />
          <Route path="/weather" element={<Weather />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </AppProvider>
  );
}

export default App;