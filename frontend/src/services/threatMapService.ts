import axios from 'axios';

export interface ThreatMapData {
  country: string;
  coordinates: [number, number];
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  attackType: string;
  caseCount: number;
}

export const getThreatMapData = async (token: string): Promise<ThreatMapData[]> => {
  const response = await axios.get('http://localhost:5000/api/threat-map', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
