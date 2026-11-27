const fs = require('fs');
const ref = fs.readFileSync('reference_ReelHack_Season_0111_2.html', 'utf8');
console.log('Size:', ref.length, 'bytes');

// Check script tags and ids
const scripts = ref.match(/<script[\s\S]*?<\/script>/gi) || [];
console.log('Script tags count:', scripts.length);

// Extract form elements
const forms = ref.match(/<form[\s\S]*?<\/form>/gi) || [];
console.log('Forms count:', forms.length);

// Find IDs of forms and inputs
const idMatches = [...ref.matchAll(/id=["']([^"']+)["']/gi)].map(m => m[1]);
console.log('Key IDs:', idMatches.filter(id => /reg|sub|stage|lookup|verif|form|btn|modal|fox|intro/i.test(id)));

// Check challenges
const psMatches = [...ref.matchAll(/PS\d+/gi)].map(m => m[0]);
console.log('PS matches:', Array.from(new Set(psMatches)));

// Find section tags
const sections = [...ref.matchAll(/<section[^>]*id=["']([^"']+)["'][^>]*>/gi)].map(m => m[1]);
console.log('Sections:', sections);

// Check if supabase or any external API is configured in the script
for (let i = 0; i < scripts.length; i++) {
  const s = scripts[i];
  if (/supabase|http|fetch|ajax|axios|rpc|localStorage/i.test(s)) {
    console.log(`Script ${i} has network/storage keywords, length: ${s.length}`);
    fs.writeFileSync(`reference_script_${i}.js`, s, 'utf8');
  }
}
