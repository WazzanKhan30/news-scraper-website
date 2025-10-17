// server.js
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const db = require('./database');
const { scrapeNews } = require('./scraper');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// API Route: Get all news
app.get('/api/news', (req, res) => {
  db.all(
    'SELECT * FROM news ORDER BY scraped_at DESC LIMIT 50',
    [],
    (err, rows) => {
      if (err) {
        console.error('❌ Database error:', err);
        res.status(500).json({ error: 'Database error' });
      } else {
        res.json(rows);
      }
    }
  );
});

// API Route: Trigger manual scrape
app.post('/api/scrape', async (req, res) => {
  try {
    await scrapeNews();
    res.json({ message: 'Scraping completed successfully!' });
  } catch (error) {
    res.status(500).json({ error: 'Scraping failed' });
  }
});

// API Route: Get scraping stats
app.get('/api/stats', (req, res) => {
  db.get('SELECT COUNT(*) as total FROM news', [], (err, row) => {
    if (err) {
      res.status(500).json({ error: 'Database error' });
    } else {
      res.json({ total_articles: row.total });
    }
  });
});

// Cron Job: Auto-scrape every 6 hours
cron.schedule('0 */6 * * *', async () => {
  console.log('⏰ Running scheduled scraping...');
  await scrapeNews();
});

// Initial scrape on startup
scrapeNews();

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log('📰 News scraping active!');
});