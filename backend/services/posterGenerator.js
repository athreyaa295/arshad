const fs = require('fs');
const path = require('path');
const https = require('https');
const Poster = require('../models/Poster');

// Ensure upload directory exists
const POSTER_DIR = path.join(__dirname, '..', 'public', 'uploads', 'posters');
if (!fs.existsSync(POSTER_DIR)) {
  fs.mkdirSync(POSTER_DIR, { recursive: true });
}

/**
 * Detailed, high-quality prompts for each category for Stable Diffusion
 */
const PROMPTS = {
  sports: [
    'Professional sports equipment promotional poster, premium cricket bat, football, tennis racket arranged beautifully on dark background, dramatic lighting, gold accents, ultra realistic product photography, 4K, sharp details, luxury sports brand advertisement',
    'Dynamic sports gear sale poster, running shoes, basketballs, gym equipment, neon glow effects, modern gradient background, energetic composition, professional commercial photography, vivid colors, premium quality',
  ],
  electronics: [
    'Premium electronics store promotional poster, latest smartphone, wireless earbuds, smartwatch arranged on sleek dark marble surface, blue LED ambient lighting, ultra modern, professional product photography, 4K render, luxury tech advertisement',
    'High-tech electronics sale banner, laptop, tablet, gaming headset floating with holographic effects, futuristic dark background with cyan glow, professional commercial art, stunning visual, 8K quality',
  ],
  sunglasses: [
    'Luxury sunglasses collection promotional poster, designer aviator and wayfarer sunglasses on marble surface with palm leaf shadows, golden hour lighting, premium fashion photography, magazine quality, elegant composition, 4K',
    'Premium sunglasses brand advertisement poster, stylish sunglasses with mirror lenses reflecting tropical beach, clean white background, fashion editorial style, professional product photography, luxury brand feel',
  ],
  toys: [
    'Colorful kids toys promotional poster, teddy bears, building blocks, remote control cars arranged playfully, bright cheerful background with confetti, professional toy store advertisement, vibrant colors, fun atmosphere, 4K quality',
    'Premium toy store sale banner, action figures, board games, stuffed animals, colorful balloons, rainbow gradient background, playful typography space, professional commercial photography, child-friendly, exciting composition',
  ],
};

/**
 * Generate image instantly using Pollinations API (No tokens needed, free, unlimited)
 */
function generatePollinationsImage(prompt, category) {
  return new Promise((resolve, reject) => {
    const timestamp = Date.now();
    const filename = `ai_pollinations_${category}_${timestamp}.jpeg`;
    const outputPath = path.join(POSTER_DIR, filename);

    // Format prompt for URL
    const encodedPrompt = encodeURIComponent(`${prompt}, high quality, highly detailed, realistic, 8k resolution, cinematic lighting`);
    const seed = Math.floor(Math.random() * 10000);
    const width = 1024;
    const height = 768;
    const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true`;

    console.log(`  🚀 Downloading image from Pollinations...`);

    const fileStream = fs.createWriteStream(outputPath);

    https.get(pollinationsUrl, (response) => {
      if (response.statusCode >= 200 && response.statusCode < 300) {
        response.pipe(fileStream);
        fileStream.on('finish', () => {
          fileStream.close();
          resolve(`/uploads/posters/${filename}`);
        });
      } else {
        fileStream.close();
        fs.unlink(outputPath, () => {}); // delete empty file
        reject(new Error(`Failed to download from Pollinations: status ${response.statusCode}`));
      }
    }).on('error', (err) => {
      fileStream.close();
      fs.unlink(outputPath, () => {}); // delete empty file
      reject(err);
    });
  });
}

/**
 * Main function: Generate daily posters based on odd/even day
 * Now configured to start as "deploy-ready" (isActive: false)
 */
async function generateDailyPosters() {
  const today = new Date().getDate();
  const dayType = today % 2 === 0 ? 'even' : 'odd';
  const categories = dayType === 'odd' ? ['sports', 'electronics'] : ['sunglasses', 'toys'];

  console.log(`\n🤖 ═══════════════════════════════════════════════`);
  console.log(`🤖  LOCAL AI Poster Generator - Day ${today} (${dayType})`);
  console.log(`🤖  Categories: ${categories.join(', ')}`);
  console.log(`🤖 ═══════════════════════════════════════════════\n`);

  const results = [];

  for (const category of categories) {
    try {
      // We need 2 images per category as per user request
      for (let i = 1; i <= 2; i++) {
        const prompts = PROMPTS[category];
        const prompt = prompts[(i - 1) % prompts.length]; // Pick distinct prompts if available

        console.log(`📸 Generating ${category} poster ${i}/2 instantly...`);
        
        try {
          const imageUrl = await generatePollinationsImage(prompt, category);

          const poster = await Poster.create({
            title: `${category.charAt(0).toUpperCase() + category.slice(1)} - AI (${i}/2)`,
            category,
            imageUrl,
            dayType,
            generationType: 'ai',
            isActive: false, // Wait for admin to deploy
            generatedDate: new Date(),
          });

          results.push(poster);
          console.log(`✅ ${category} poster ${i} saved: ${imageUrl}\n`);
        } catch (genError) {
          console.error(`❌ Failed AI generation for ${category}: ${genError.message}`);
          throw genError;
        }
      }
    } catch (error) {
      console.error(`❌ Complete failure for ${category}: ${error.message}\n`);
    }
  }

  console.log(`\n🤖 ═══════════════════════════════════════════════`);
  console.log(`🤖  Local Generation complete! ${results.length} posters created.`);
  console.log(`🤖  They are ready to be DEPLOYED from the Admin Panel.`);
  console.log(`🤖 ═══════════════════════════════════════════════\n`);

  return results;
}

module.exports = { generateDailyPosters };
