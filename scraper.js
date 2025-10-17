// scraper.js
const axios = require('axios');
const cheerio = require('cheerio');
const db = require('./database');

// Function to scrape news from BBC Tech
async function scrapeNews() {
  try {
    console.log('🔍 Starting news scraping...');
    
    // Fetch the webpage
    const response = await axios.get('https://www.bbc.com/news/technology', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const html = response.data;
    const $ = cheerio.load(html);
    const articles = [];

    // Extract news articles
    $('article').each((i, element) => {
      const title = $(element).find('h2').text().trim();
      const description = $(element).find('p').first().text().trim();
      const link = $(element).find('a').attr('href');

      if (title && link) {
        const fullLink = link.startsWith('http') ? link : `https://www.bbc.com${link}`;
        articles.push({
          title,
          description: description || 'No description available',
          link: fullLink,
          source: 'BBC Tech'
        });
      }
    });

    console.log(`✅ Found ${articles.length} articles`);

    // Save to database
    articles.forEach((article) => {
      db.run(
        `INSERT OR IGNORE INTO news (title, description, link, source) VALUES (?, ?, ?, ?)`,
        [article.title, article.description, article.link, article.source],
        (err) => {
          if (err && !err.message.includes('UNIQUE')) {
            console.error('❌ Error saving article:', err);
          }
        }
      );
    });

    console.log('✅ News scraping completed!');
    return articles;

  } catch (error) {
    console.error('❌ Scraping error:', error.message);
    return [];
  }
}

module.exports = { scrapeNews };