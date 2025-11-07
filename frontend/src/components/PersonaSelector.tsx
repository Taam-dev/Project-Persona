// src/components/PersonaSelector.tsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config/api';

interface Persona {
  id: string;
  name: string;
  description: string;
}

interface PersonaSelectorProps {
  onPersonaChange: (personaId: string) => void;
}

const PersonaSelector: React.FC<PersonaSelectorProps> = ({ onPersonaChange }) => {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [selectedPersona, setSelectedPersona] = useState('friendly');

  useEffect(() => {
    fetchPersonas();
  }, []);

  const fetchPersonas = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/personas`);
      setPersonas(response.data);
    } catch (error) {
      console.error('Failed to fetch personas:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newPersona = e.target.value;
    setSelectedPersona(newPersona);
    onPersonaChange(newPersona);
  };

  return (
    <div className="flex items-center space-x-2 p-2 bg-white rounded-lg shadow">
      <label className="text-sm font-medium text-gray-700">AI Personality:</label>
      <select
        value={selectedPersona}
        onChange={handleChange}
        className="flex-1 px-3 py-1 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
      >
        {personas.map((persona) => (
          <option key={persona.id} value={persona.id}>
            {persona.name} - {persona.description}
          </option>
        ))}
      </select>
    </div>
  );
};

export default PersonaSelector;