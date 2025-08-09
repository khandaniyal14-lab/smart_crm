// src/components/LeadFetcher.tsx
import React, { useEffect } from 'react';
import axios from 'axios';

const API_KEY = "your_api_key";
const API_SECRET = "your_api_secret";
const baseURL = "http://localhost:8000/api/resource";

const LeadFetcher = () => {
  useEffect(() => {
    axios.get(`${baseURL}/Lead`, {
      headers: {
        "Authorization": `token ${API_KEY}:${API_SECRET}`
      }
    })
    .then(res => {
      console.log("Leads:", res.data);
    })
    .catch(err => {
      console.error("Error fetching leads:", err);
    });
  }, []);

  return (
    <div>
      <h2>Fetching Leads...</h2>
    </div>
  );
};

export default LeadFetcher;
