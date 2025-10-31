const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();
const port = process.env.PORT || 3001;

// Debug: Cek environment variables
console.log('Environment variables check:');
console.log('SUPABASE_URL:', process.env.SUPABASE_URL ? '✅ Found' : '❌ Missing');
console.log('SUPABASE_KEY:', process.env.SUPABASE_KEY ? '✅ Found' : '❌ Missing');
console.log('PORT:', process.env.PORT || 3001);

// Validate required environment variables
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
  console.error('❌ ERROR: Missing Supabase environment variables!');
  console.error('Please check your .env file');
  process.exit(1);
}

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Test database connection
app.get('/test-db', async (req, res) => {
  try {
    console.log('Testing database connection...');
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .limit(1);

    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: error.message });
    }

    console.log('✅ Database connection successful!');
    res.json({ 
      message: 'Database connected successfully!',
      data: data 
    });
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    res.status(500).json({ error: error.message });
  }
});

// Routes
app.get('/transactions', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/transactions', async (req, res) => {
  try {
    const { type, amount, category, description, user_id } = req.body;

    if (!type || !amount || !user_id) {
      return res.status(400).json({ error: 'Type, amount, and user_id are required' });
    }

    const { data, error } = await supabase
      .from('transactions')
      .insert([{ type, amount, category, description, user_id }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/transactions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Hello from Aplikasi Tabungan API!',
    status: 'Running',
    timestamp: new Date().toISOString()
  });
});

app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
  console.log(`📡 URL: http://localhost:${port}`);
  console.log(`🔍 Test DB: http://localhost:${port}/test-db`);
});