// src/routes/personas.js
const express = require('express');
const router = express.Router();
const personas = require('../data/personas');

// GET all personas
router.get('/', (req, res) => {
  const personaList = Object.values(personas).map(p => ({
    id: p.id,
    name: p.name,
    description: p.description
  }));
  res.json(personaList);
});

// GET specific persona
router.get('/:id', (req, res) => {
  const persona = personas[req.params.id];
  if (!persona) {
    return res.status(404).json({ error: 'Persona not found' });
  }
  res.json({
    id: persona.id,
    name: persona.name,
    description: persona.description
  });
});

module.exports = router;