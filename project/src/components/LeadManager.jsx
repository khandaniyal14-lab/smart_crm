import React, { useEffect, useState } from 'react';

const API_KEY = "88382ab778d9abd";
const API_SECRET = "60ac69edb57afb2";

export function LeadManager() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:8000/api/resource/Lead', {
      headers: {
        Authorization: `token ${API_KEY}:${API_SECRET}`,
        'Content-Type': 'application/json',
      },
    })
      .then(res => {
        if (!res.ok) throw new Error(`Error: ${res.status}`);
        return res.json();
      })
      .then(data => {
        setLeads(data.data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading leads...</p>;
  if (error) return <p>Error loading leads: {error}</p>;

  return (
    <div>
      <h1>Lead Manager</h1>
      <button>Filter</button> <button>Add Lead</button>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <th>#</th>
            <th>Lead Name</th>
            <th>Company</th>
            <th>Priority</th>
            <th>Opportunity</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead, index) => (
            <tr key={lead.name} style={{ borderBottom: '1px solid #eee' }}>
              <td>{index + 1}</td>
              <td>{lead.lead_name}</td>
              <td>{lead.company_name || 'N/A'}</td>
              <td>{lead.priority || 'N/A'}</td>
              <td>${lead.opportunity_amount?.toLocaleString() || '0'}</td>
              <td>{lead.status || 'N/A'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
