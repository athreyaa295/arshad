/**
 * ═══════════════════════════════════════════════════════════
 *  STARTUP POSTER GENERATOR
 *  This script runs on Windows boot via Task Scheduler.
 *  It checks if today's posters exist — if not, generates them.
 *  This ensures posters are created even if the PC was OFF at midnight.
 * ═══════════════════════════════════════════════════════════
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

// Logging with timestamps
function log(msg) {
  const ts = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  console.log(`[${ts}] ${msg}`);
  
  // Also write to a log file for debugging
  const fs = require('fs');
  const logDir = path.join(__dirname, '..', 'logs');
  if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
  const logFile = path.join(logDir, 'poster-generation.log');
  fs.appendFileSync(logFile, `[${ts}] ${msg}\n`);
}

async function main() {
  log('═══════════════════════════════════════════════');
  log('🤖 Startup Poster Generator activated');
  log(`📅 Today: ${new Date().toLocaleDateString('en-IN')}`);
  log(`📅 Day: ${new Date().getDate()} (${new Date().getDate() % 2 === 0 ? 'EVEN' : 'ODD'})`);
  log('═══════════════════════════════════════════════');

  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/arshad_ecommerce';
    log(`🔗 Connecting to MongoDB: ${mongoUri}`);
    await mongoose.connect(mongoUri);
    log('✅ MongoDB connected');

    // Import the Poster model
    const Poster = require('../models/Poster');

    // Check if today's posters already exist
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0);
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);

    const existingPosters = await Poster.find({
      generationType: 'ai',
      createdAt: { $gte: startOfDay, $lte: endOfDay },
    });

    if (existingPosters.length > 0) {
      log(`✅ Today's AI posters already exist (${existingPosters.length} found). Skipping generation.`);
      existingPosters.forEach(p => {
        log(`   📸 ${p.category} — ${p.title}`);
      });
    } else {
      log('⚡ No AI posters for today. Generating now...');
      
      const { generateDailyPosters } = require('../services/posterGenerator');
      const results = await generateDailyPosters();
      
      log(`✅ Generated ${results.length} poster(s) successfully!`);
      results.forEach(p => {
        log(`   📸 ${p.category} — ${p.imageUrl}`);
      });
    }

  } catch (error) {
    log(`❌ ERROR: ${error.message}`);
    log(`   Stack: ${error.stack}`);
  } finally {
    await mongoose.disconnect();
    log('🔌 MongoDB disconnected');
    log('═══════════════════════════════════════════════\n');
  }
}

main();
