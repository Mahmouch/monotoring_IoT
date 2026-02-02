import React, { useEffect, useState } from 'react';
import { ref, onValue, database } from '../back/firebase.js';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Box } from "@mui/material";
import Sidebar from '../Dashboard/Sidebar.jsx';
import TopBar from '../Dashboard/TopBar.jsx';

const capteursList = [
  { value: 'temperature', label: 'Température' },
  { value: 'humidity', label: 'Humidité' },
  { value: 'gas', label: 'Pression' },
  { value: 'waterlevel', label: 'Niveau d\'eau' },
  { value: 'camera', label: 'Caméra' },
];

const History = ({ darkMode, toggleDarkMode }) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedCapteur, setSelectedCapteur] = useState('temperature');
  const [graphData, setGraphData] = useState([]);

  useEffect(() => {
    if (selectedDate) {
      const dataRef = ref(database, 'capteurs/' + selectedDate);
      onValue(dataRef, (snapshot) => {
        const data = snapshot.val();
        if (!data) return setGraphData([]);

        const formattedData = Object.entries(data).map(([heure, valeurs]) => ({
          time: heure,
          temperature: valeurs.Temperature,
          humidity: valeurs.Humidity,
          gas: valeurs.pression,
          waterlevel: valeurs.valeur_brute,
        }));

        formattedData.sort((a, b) => a.time.localeCompare(b.time));
        setGraphData(formattedData);
      });
    }
  }, [selectedDate]);

  const exportToCSV = () => {
    if (graphData.length === 0) return;

    const headers = ['Heure'];
    if (selectedCapteur === 'temperature') headers.push('Température');
    if (selectedCapteur === 'humidity') headers.push('Humidité');
    if (selectedCapteur === 'gas') headers.push('Gaz');
    if (selectedCapteur === 'waterlevel') headers.push('Niveau d\'eau');

    const rows = graphData.map(row => {
      const arr = [row.time];
      arr.push(row[selectedCapteur] ?? '');
      return arr;
    });

    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `capteurs_${selectedDate}_${selectedCapteur}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Sidebar />
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <TopBar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        <Box sx={{ flexGrow: 1, p: { xs: 1, md: 4 }, bgcolor: 'background.default' }}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: 'center', gap: 2, mb: 3 }}>
            <h2 style={{ margin: 0, flex: 1 }}>Historique des capteurs</h2>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #ccc', fontSize: 16 }}
            />
            <select
              value={selectedCapteur}
              onChange={e => setSelectedCapteur(e.target.value)}
              style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #ccc', fontSize: 16 }}
            >
              {capteursList.map(cap => (
                <option key={cap.value} value={cap.value}>{cap.label}</option>
              ))}
            </select>
            <button
              onClick={exportToCSV}
              style={{ marginLeft: 10, padding: '6px 18px', borderRadius: 6, background: '#1976d2', color: '#fff', border: 'none', fontWeight: 600, cursor: 'pointer' }}
              disabled={graphData.length === 0}
            >
              📥 Exporter CSV
            </button>
          </Box>

          {graphData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={graphData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                {selectedCapteur === 'temperature' && (
                  <Line type="monotone" dataKey="temperature" stroke="#ff7300" name="Température (°C)" />
                )}
                {selectedCapteur === 'humidity' && (
                  <Line type="monotone" dataKey="humidity" stroke="#387908" name="Humidité (%)" />
                )}
                {selectedCapteur === 'gas' && (
                  <Line type="monotone" dataKey="gas" stroke="#8884d8" name="Pression (ppm)" />
                )}
                {selectedCapteur === 'waterlevel' && (
                  <Line type="monotone" dataKey="waterlevel" stroke="#00bcd4" name="Niveau d'eau (cm)" />
                )}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            selectedDate && <p style={{ color: '#888', textAlign: 'center', marginTop: 40 }}>Aucune donnée trouvée pour cette date.</p>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default History;
