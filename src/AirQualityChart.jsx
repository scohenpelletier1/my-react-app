import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

function AirQualityChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // CSV parser function to handle quoted fields
  const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length === 0) return [];
    
    const parsedData = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const values = [];
      let current = '';
      let inQuotes = false;
      
      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      values.push(current.trim()); // Push the last value
      
      if (values.length >= 11) {
        const row = {
          uniqueId: values[0],
          indicatorId: values[1],
          name: values[2],
          measure: values[3],
          measureInfo: values[4],
          geoTypeName: values[5],
          geoJoinId: values[6],
          geoPlaceName: values[7],
          timePeriod: values[8],
          startDate: values[9],
          dataValue: parseFloat(values[10]) || 0,
          message: values[11] || ''
        };
        parsedData.push(row);
      }
    }
    
    return parsedData;
  };

  useEffect(() => {
    // Load CSV file from public folder
    fetch('/Air_Quality.csv')
      .then(response => {
        if (!response.ok) {
          throw new Error(`Failed to load CSV: ${response.status} ${response.statusText}`);
        }
        return response.text();
      })
      .then(text => {
        const parsedData = parseCSV(text);
        setData(parsedData);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error loading CSV:', error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>
        Loading air quality data...
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>
        No data available. Please ensure Air_Quality.csv is in the public folder.
      </div>
    );
  }

  // Process data for time series (Annual Average only)
  const annualData = data.filter(d => d.timePeriod && d.timePeriod.includes('Annual Average'));
  
  // Group by year and pollutant, averaging multiple values for same year/pollutant
  const yearlyData = {};
  
  annualData.forEach(d => {
    // First try to extract year from Time Period (e.g., "Annual Average 2015")
    let year = null;
    if (d.timePeriod) {
      const yearMatch = d.timePeriod.match(/\b(20\d{2})\b/);
      if (yearMatch) {
        year = parseInt(yearMatch[1]);
      }
    }
    
    // Fallback to parsing date if year not found in Time Period
    if (!year || isNaN(year)) {
      const dateParts = d.startDate.split('/');
      if (dateParts.length === 3) {
        year = parseInt(dateParts[2]);
      } else {
        // Try parsing as Date object
        const date = new Date(d.startDate);
        year = date.getFullYear();
      }
    }
    
    if (!isNaN(year) && year > 2000 && year < 2030) {
      if (!yearlyData[year]) {
        yearlyData[year] = { year, NO2: [], PM25: [] };
      }
      
      if (d.name && d.name.includes('NO2')) {
        yearlyData[year].NO2.push(d.dataValue);
      } else if (d.name && d.name.includes('PM 2.5')) {
        yearlyData[year].PM25.push(d.dataValue);
      }
    }
  });

  // Calculate averages and format for chart
  const timeSeriesChartData = Object.values(yearlyData)
    .map(d => ({
      year: d.year,
      'NO2 (ppb)': d.NO2.length > 0 ? d.NO2.reduce((a, b) => a + b, 0) / d.NO2.length : null,
      'PM 2.5 (mcg/m³)': d.PM25.length > 0 ? d.PM25.reduce((a, b) => a + b, 0) / d.PM25.length : null
    }))
    .sort((a, b) => a.year - b.year)
    .filter(d => d['NO2 (ppb)'] !== null || d['PM 2.5 (mcg/m³)'] !== null);

  // Process data for location comparison (Annual Average, most recent year)
  const recentYear = Math.max(...Object.keys(yearlyData).map(y => parseInt(y)));
  const locationData = {};
  
  annualData
    .filter(d => {
      // First try to extract year from Time Period (e.g., "Annual Average 2015")
      let year = null;
      if (d.timePeriod) {
        const yearMatch = d.timePeriod.match(/\b(20\d{2})\b/);
        if (yearMatch) {
          year = parseInt(yearMatch[1]);
        }
      }
      
      // Fallback to parsing date if year not found in Time Period
      if (!year || isNaN(year)) {
        const dateParts = d.startDate.split('/');
        if (dateParts.length === 3) {
          year = parseInt(dateParts[2]);
        } else {
          year = new Date(d.startDate).getFullYear();
        }
      }
      return year === recentYear;
    })
    .forEach(d => {
      const location = d.geoPlaceName;
      if (location) {
        if (!locationData[location]) {
          locationData[location] = { location, NO2: [], PM25: [] };
        }
        if (d.name && d.name.includes('NO2')) {
          locationData[location].NO2.push(d.dataValue);
        } else if (d.name && d.name.includes('PM 2.5')) {
          locationData[location].PM25.push(d.dataValue);
        }
      }
    });

  const locationChartData = Object.values(locationData)
    .map(d => ({
      location: d.location,
      NO2: d.NO2.length > 0 ? d.NO2.reduce((a, b) => a + b, 0) / d.NO2.length : null,
      PM25: d.PM25.length > 0 ? d.PM25.reduce((a, b) => a + b, 0) / d.PM25.length : null
    }))
    .filter(d => d.NO2 !== null || d.PM25 !== null)
    .sort((a, b) => (b.NO2 || 0) - (a.NO2 || 0))
    .slice(0, 10); // Top 10 locations

  // Process data for seasonal comparison
  const seasonalData = {};
  data.forEach(d => {
    if (d.timePeriod && (d.timePeriod.includes('Winter') || d.timePeriod.includes('Summer'))) {
      // Extract year from Time Period (e.g., "Winter 2015-16" or "Summer 2015")
      let year = null;
      if (d.timePeriod) {
        // Match patterns like "Winter 2015-16" or "Summer 2015"
        const yearMatch = d.timePeriod.match(/\b(20\d{2})\b/);
        if (yearMatch) {
          year = parseInt(yearMatch[1]);
        }
      }
      
      // Fallback to parsing date if year not found in Time Period
      if (!year || isNaN(year)) {
        const dateParts = d.startDate.split('/');
        if (dateParts.length === 3) {
          year = parseInt(dateParts[2]);
        } else {
          year = new Date(d.startDate).getFullYear();
        }
      }
      
      if (!isNaN(year) && year > 2000 && year < 2030) {
        const season = d.timePeriod.includes('Winter') ? 'Winter' : 'Summer';
        const pollutant = d.name && d.name.includes('NO2') ? 'NO2' : 'PM25';
        const key = `${year}-${season}-${pollutant}`;
        
        if (!seasonalData[key]) {
          seasonalData[key] = {
            year,
            season,
            pollutant,
            values: []
          };
        }
        seasonalData[key].values.push(d.dataValue);
      }
    }
  });

  const seasonalChartData = {};
  Object.values(seasonalData).forEach(d => {
    const avgValue = d.values.reduce((a, b) => a + b, 0) / d.values.length;
    const key = `${d.year}-${d.pollutant}`;
    if (!seasonalChartData[key]) {
      seasonalChartData[key] = { year: d.year, pollutant: d.pollutant };
    }
    seasonalChartData[key][d.season] = avgValue;
  });

  const seasonalComparison = Object.values(seasonalChartData)
    .filter(d => d.pollutant === 'NO2')
    .sort((a, b) => a.year - b.year)
    .slice(-10) // Last 10 years
    .map(d => ({
      year: d.year,
      Winter: d.Winter || null,
      Summer: d.Summer || null
    }))
    .filter(d => d.Winter !== null || d.Summer !== null);

  return (
    <div className="container" style={{ 
      paddingTop: 'var(--spacing-2xl)',
      paddingBottom: 'var(--spacing-2xl)'
    }}>
      <div className="page-header">
        <h1 className="page-title">Air Quality Data Visualization</h1>
        <p className="page-subtitle">NYC Air Quality Trends and Analysis</p>
      </div>
      
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Trends Over Time (NYC Averages)</h2>
          <p className="card-subtitle">Annual average concentrations of NO₂ and PM 2.5 over the years</p>
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={timeSeriesChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="year" stroke="var(--text-secondary)" />
            <YAxis yAxisId="left" stroke="#8884d8" label={{ value: 'NO2 (ppb)', angle: -90, position: 'insideLeft' }} />
            <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" label={{ value: 'PM 2.5 (mcg/m³)', angle: 90, position: 'insideRight' }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'var(--bg-primary)', 
                border: `1px solid var(--border-color)`, 
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-md)'
              }}
            />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="NO2 (ppb)" stroke="#8884d8" strokeWidth={3} dot={{ r: 4 }} />
            <Line yAxisId="right" type="monotone" dataKey="PM 2.5 (mcg/m³)" stroke="#82ca9d" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Location Comparison ({recentYear} NYC Averages)</h2>
          <p className="card-subtitle">Comparing air quality across different NYC locations</p>
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={locationChartData} margin={{ top: 5, right: 30, left: 20, bottom: 80 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis 
              dataKey="location" 
              angle={-45} 
              textAnchor="end" 
              height={120}
              stroke="var(--text-secondary)"
              interval={0}
            />
            <YAxis stroke="var(--text-secondary)" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'var(--bg-primary)', 
                border: `1px solid var(--border-color)`, 
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-md)'
              }}
            />
            <Legend verticalAlign="bottom" align="left" wrapperStyle={{ transform: 'translateY(95px)' }} />
            <Bar dataKey="NO2" fill="#8884d8" name="NO2 (ppb)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="PM25" fill="#82ca9d" name="PM 2.5 (mcg/m³)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Seasonal Comparison - NO2 (Winter vs Summer)</h2>
          <p className="card-subtitle">Comparing NO₂ levels between winter and summer seasons</p>
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={seasonalComparison} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="year" stroke="var(--text-secondary)" />
            <YAxis stroke="var(--text-secondary)" label={{ value: 'NO2 (ppb)', angle: -90, position: 'insideLeft' }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'var(--bg-primary)', 
                border: `1px solid var(--border-color)`, 
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-md)'
              }}
            />
            <Legend />
            <Line type="monotone" dataKey="Winter" stroke="#ff7300" strokeWidth={3} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="Summer" stroke="#00b300" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default AirQualityChart;

