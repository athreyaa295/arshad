const cron = require('node-cron');
const { generateDailyPosters } = require('./posterGenerator');

/**
 * Initialize all cron jobs for the application
 * 
 * Schedule: Runs every day at 12:00 AM (midnight)
 * This ensures posters are generated at the start of each new day
 * 
 * The cron runs ON THE SERVER — so even if the user's computer is off,
 * as long as the server is deployed (e.g., on Render, Railway, VPS),
 * the posters will be generated automatically.
 */
function initCronJobs() {
  console.log('⏰ Initializing Cron Scheduler...\n');

  // ── Daily Poster Generation: Every day at 12:00 AM ──
  cron.schedule('0 0 * * *', async () => {
    console.log('\n🕛 [CRON] Midnight trigger — Starting daily poster generation...');
    try {
      await generateDailyPosters();
      console.log('🕛 [CRON] Daily poster generation completed.\n');
    } catch (error) {
      console.error('🕛 [CRON] Daily poster generation failed:', error.message);
    }
  }, {
    timezone: 'Asia/Kolkata', // IST timezone
  });

  // ── Also run at 6:00 AM as a backup ──
  cron.schedule('0 6 * * *', async () => {
    console.log('\n🌅 [CRON] 6 AM backup trigger — Checking if posters exist for today...');
    try {
      const Poster = require('../models/Poster');
      const today = new Date();
      const startOfDay = new Date(today.setHours(0, 0, 0, 0));
      const existing = await Poster.findOne({
        generationType: 'ai',
        createdAt: { $gte: startOfDay },
      });

      if (!existing) {
        console.log('🌅 [CRON] No posters found for today — generating now...');
        await generateDailyPosters();
      } else {
        console.log('🌅 [CRON] Posters already exist for today. Skipping.\n');
      }
    } catch (error) {
      console.error('🌅 [CRON] Backup generation failed:', error.message);
    }
  }, {
    timezone: 'Asia/Kolkata',
  });

  console.log('  ✅ Daily poster generation → 12:00 AM IST');
  console.log('  ✅ Backup poster check     → 6:00 AM IST\n');
}

module.exports = { initCronJobs };
