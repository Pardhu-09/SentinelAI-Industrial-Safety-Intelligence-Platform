import { Request, Response } from 'express';

export const getMapThreats = async (req: Request, res: Response) => {
  try {
    const threats = [
      {
        country: "India",
        lat: 20.5937,
        lng: 78.9629,
        threat: "Digital Arrest Scam",
        severity: "Critical",
        cases: 12430
      },
      {
        country: "United States",
        lat: 37.0902,
        lng: -95.7129,
        threat: "Phishing Attack",
        severity: "High",
        cases: 8200
      },
      {
        country: "Germany",
        lat: 51.1657,
        lng: 10.4515,
        threat: "Bank Fraud",
        severity: "Medium",
        cases: 5000
      },
      {
        country: "Australia",
        lat: -25.2744,
        lng: 133.7751,
        threat: "UPI Fraud",
        severity: "Safe",
        cases: 1200
      },
      {
        country: "Brazil",
        lat: -14.2350,
        lng: -51.9253,
        threat: "Ransomware Threat",
        severity: "Critical",
        cases: 930
      }
    ];

    res.status(200).json(threats);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching map threats', error: error.message });
  }
};

export const getThreatMap = async (req: Request, res: Response) => {
  try {
    const threats = [
      {
        country: "India",
        coordinates: [20.5937, 78.9629],
        severity: "CRITICAL",
        attackType: "Digital Arrest Scam",
        caseCount: 12430
      },
      {
        country: "USA",
        coordinates: [37.0902, -95.7129],
        severity: "HIGH",
        attackType: "Phishing Attack",
        caseCount: 8200
      },
      {
        country: "Europe",
        coordinates: [50.1109, 8.6821],
        severity: "MEDIUM",
        attackType: "Bank Fraud",
        caseCount: 5000
      },
      {
        country: "China",
        coordinates: [35.8617, 104.1954],
        severity: "HIGH",
        attackType: "Identity Theft",
        caseCount: 4200
      },
      {
        country: "Russia",
        coordinates: [61.5240, 105.3188],
        severity: "CRITICAL",
        attackType: "Malware Campaign",
        caseCount: 7100
      },
      {
        country: "Australia",
        coordinates: [-25.2744, 133.7751],
        severity: "LOW",
        attackType: "Vishing Attempt",
        caseCount: 1200
      }
    ];

    res.status(200).json(threats);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching threat map data', error: error.message });
  }
};

