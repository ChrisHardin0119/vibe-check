import { VibeTone } from './theme';

export interface VibeResult {
  tones: { tone: VibeTone; score: number }[];
  primaryTone: VibeTone;
  theRead: string;
  suggestions: string[];
  rewrites: { label: string; text: string }[];
  wordCount: number;
  exclamationCount: number;
  questionCount: number;
  capsRatio: number;
}

// Local vibe analysis engine — no API needed
// Smart pattern matching for tone detection
export function analyzeVibe(text: string): VibeResult {
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const exclamationCount = (text.match(/!/g) || []).length;
  const questionCount = (text.match(/\?/g) || []).length;
  const capsWords = words.filter(w => w === w.toUpperCase() && w.length > 1 && /[A-Z]/.test(w));
  const capsRatio = wordCount > 0 ? capsWords.length / wordCount : 0;

  // Tone scoring
  const scores: Record<VibeTone, number> = {
    confident: 0, passive: 0, aggressive: 0,
    friendly: 0, cold: 0, desperate: 0, professional: 0,
  };

  // Confident signals
  const confidentWords = ['will', 'can', 'definitely', 'absolutely', 'clearly', 'obviously', 'great', 'excellent', 'strong', 'certain', 'confident', 'ensure', 'deliver', 'achieve', 'succeed', 'proven', 'expert'];
  confidentWords.forEach(w => { if (lower.includes(w)) scores.confident += 12; });
  if (!lower.includes('maybe') && !lower.includes('perhaps') && !lower.includes('i think') && wordCount > 5) scores.confident += 8;

  // Passive signals
  const passiveWords = ['just', 'maybe', 'perhaps', 'sorry', 'apologize', 'i think', 'i guess', 'kind of', 'sort of', 'might', 'could possibly', 'if that\'s okay', 'no worries if', 'not sure if', 'i was wondering', 'would it be possible', 'i don\'t want to bother'];
  passiveWords.forEach(w => { if (lower.includes(w)) scores.passive += 15; });
  if (lower.startsWith('sorry') || lower.startsWith('i\'m sorry')) scores.passive += 20;

  // Aggressive signals
  const aggressiveWords = ['need', 'must', 'now', 'immediately', 'unacceptable', 'ridiculous', 'terrible', 'worst', 'demand', 'furious', 'angry', 'never', 'always', 'wrong', 'failure', 'incompetent', 'stupid'];
  aggressiveWords.forEach(w => { if (lower.includes(w)) scores.aggressive += 12; });
  if (capsRatio > 0.3) scores.aggressive += 25;
  if (exclamationCount > 2) scores.aggressive += 15;

  // Friendly signals
  const friendlyWords = ['thanks', 'thank you', 'appreciate', 'love', 'awesome', 'amazing', 'wonderful', 'happy', 'glad', 'hope', 'excited', 'looking forward', 'cheers', 'hey', 'hi there', 'please', 'enjoy', 'fantastic'];
  friendlyWords.forEach(w => { if (lower.includes(w)) scores.friendly += 12; });
  if (exclamationCount === 1 || exclamationCount === 2) scores.friendly += 8;
  if (lower.includes('!') && lower.includes('thanks')) scores.friendly += 10;

  // Cold signals
  const coldWords = ['per my', 'as previously stated', 'as mentioned', 'noted', 'acknowledged', 'regards', 'as per', 'please advise', 'kindly', 'henceforth', 'accordingly', 'pursuant'];
  coldWords.forEach(w => { if (lower.includes(w)) scores.cold += 18; });
  if (sentences.length > 0 && sentences.every(s => !s.includes('!') && !s.includes('?'))) scores.cold += 5;
  if (!lower.includes('thanks') && !lower.includes('please') && wordCount > 10) scores.cold += 8;

  // Desperate signals
  const desperateWords = ['please please', 'i really need', 'asap', 'urgent', 'begging', 'i\'ll do anything', 'last chance', 'don\'t leave', 'please respond', 'are you there', 'hello?', 'why aren\'t you', 'double text', 'i miss'];
  desperateWords.forEach(w => { if (lower.includes(w)) scores.desperate += 20; });
  if (questionCount > 3) scores.desperate += 15;
  if (exclamationCount > 3 && questionCount > 1) scores.desperate += 15;

  // Professional signals
  const professionalWords = ['regarding', 'attached', 'following up', 'schedule', 'meeting', 'discuss', 'proposal', 'review', 'update', 'deadline', 'deliverable', 'stakeholder', 'timeline', 'moving forward', 'circle back', 'sync', 'bandwidth'];
  professionalWords.forEach(w => { if (lower.includes(w)) scores.professional += 12; });
  if (lower.includes('dear') || lower.includes('sincerely') || lower.includes('best regards')) scores.professional += 15;

  // Normalize and sort
  const maxScore = Math.max(...Object.values(scores), 1);
  const tones = (Object.entries(scores) as [VibeTone, number][])
    .map(([tone, score]) => ({ tone, score: Math.min(Math.round((score / maxScore) * 100), 100) }))
    .sort((a, b) => b.score - a.score);

  const primaryTone = tones[0].tone;

  // Generate "The Read"
  const theRead = generateRead(primaryTone, tones, text, lower, capsRatio, exclamationCount, questionCount, wordCount);

  // Generate suggestions
  const suggestions = generateSuggestions(primaryTone, tones, lower, wordCount);

  // Generate rewrites
  const rewrites = generateRewrites(text, primaryTone);

  return { tones, primaryTone, theRead, suggestions, rewrites, wordCount, exclamationCount, questionCount, capsRatio };
}

function generateRead(primary: VibeTone, tones: { tone: VibeTone; score: number }[], text: string, lower: string, capsRatio: number, exclCount: number, questCount: number, wordCount: number): string {
  const reads: Record<VibeTone, string[]> = {
    confident: [
      'You sound sure of yourself. That\'s good — people respond to certainty.',
      'Strong energy here. You know what you want and you\'re saying it.',
      'This reads like someone who has their act together. Direct and clear.',
    ],
    passive: [
      'You\'re apologizing before you\'ve even asked for anything. Drop the "just" and "sorry."',
      'This reads like you\'re asking permission to exist. Say what you mean.',
      'You\'re hedging everything. Pick a position and own it.',
    ],
    aggressive: [
      'Whoa. This is coming in hot. If that\'s intentional, fire away. If not, dial it back.',
      'You sound angry — and the person reading this will feel it immediately.',
      'This has "I\'m writing this at 2am and I\'ll regret it tomorrow" energy.',
    ],
    friendly: [
      'Warm and approachable. This makes the reader feel good.',
      'Nice vibe — you come across as someone people want to talk to.',
      'Friendly without being over-the-top. Good balance.',
    ],
    cold: [
      'This reads like a legal document had a baby with a parking ticket.',
      '"Per my last email" energy. The reader will feel the frost.',
      'Technically correct, emotionally freezing. Add some warmth if you want a response.',
    ],
    desperate: [
      'Take a breath. This reads like you\'re spiraling. One message, one ask.',
      'The multiple questions and exclamation marks are giving anxiety. Simplify.',
      'You\'re chasing. Step back, wait, and send one clear message.',
    ],
    professional: [
      'Clean, business-appropriate, gets the point across. Solid.',
      'Corporate but not soulless. This would land well in a work context.',
      'This reads like someone who writes good emails for a living.',
    ],
  };

  const options = reads[primary];
  // Add context-specific reads
  if (capsRatio > 0.4) return 'YOU\'RE YELLING. Unless that\'s the point, turn off caps lock.';
  if (lower.startsWith('hey') && wordCount < 5) return 'This is giving "I typed hey and stared at my phone for 20 minutes." Say more.';
  if (questCount > 4) return 'That\'s a lot of questions. Pick the one that matters most and lead with it.';
  if (wordCount > 150) return 'This is a novel. Most people will skim after the first paragraph. Front-load the important stuff.';
  if (wordCount < 3) return 'That\'s... barely a message. Are you sure that\'s enough context?';

  return options[Math.floor(Math.random() * options.length)];
}

function generateSuggestions(primary: VibeTone, tones: { tone: VibeTone; score: number }[], lower: string, wordCount: number): string[] {
  const tips: string[] = [];

  if (lower.includes('just')) tips.push('Remove "just" — it undermines your point. "I just wanted to ask" → "I wanted to ask"');
  if (lower.includes('sorry') && primary !== 'aggressive') tips.push('Replace "sorry" with action. "Sorry for the delay" → "Thanks for your patience"');
  if (lower.includes('i think')) tips.push('"I think" weakens your statement. If you believe it, say it directly.');
  if (lower.includes('kind of') || lower.includes('sort of')) tips.push('Drop "kind of" / "sort of" — commit to what you\'re saying.');
  if (lower.includes('per my last')) tips.push('"Per my last email" is universally understood as passive-aggressive. Try "As I mentioned" or just restate it.');
  if (lower.includes('please advise')) tips.push('"Please advise" sounds like a hostage negotiation. Ask a specific question instead.');
  if (lower.includes('no worries if not')) tips.push('"No worries if not" tells them it\'s okay to say no. Only include this if you mean it.');
  if (wordCount > 100) tips.push('Consider cutting this by 30%. Most messages are stronger when they\'re shorter.');
  if (tones[0].score > 80 && primary === 'aggressive') tips.push('Let this sit in drafts for 10 minutes before sending. Seriously.');

  if (tips.length === 0) {
    tips.push('This reads well. No major vibe issues detected.');
  }

  return tips.slice(0, 4);
}

function generateRewrites(text: string, primary: VibeTone): { label: string; text: string }[] {
  // Simple rewrite suggestions based on common patterns
  let softer = text;
  let direct = text;

  // Softer version
  softer = softer.replace(/\bI need\b/gi, 'It would be great if');
  softer = softer.replace(/\bYou must\b/gi, 'Would you be able to');
  softer = softer.replace(/\bimmediately\b/gi, 'when you get a chance');
  softer = softer.replace(/!+/g, '.');
  if (!softer.toLowerCase().includes('thanks') && !softer.toLowerCase().includes('thank')) {
    softer += ' Thanks!';
  }

  // More direct version
  direct = direct.replace(/\bI was wondering if\b/gi, 'Can you');
  direct = direct.replace(/\bWould it be possible to\b/gi, 'Please');
  direct = direct.replace(/\bI think\b/gi, '');
  direct = direct.replace(/\bjust\b/gi, '');
  direct = direct.replace(/\bmaybe\b/gi, '');
  direct = direct.replace(/\bsort of\b/gi, '');
  direct = direct.replace(/\bkind of\b/gi, '');
  direct = direct.replace(/\bSorry,?\s*/gi, '');
  direct = direct.replace(/\s+/g, ' ').trim();

  const rewrites = [];
  if (softer !== text) rewrites.push({ label: '🕊️ Softer', text: softer.trim() });
  rewrites.push({ label: '⚡ More Direct', text: direct || text });
  if (primary === 'cold' || primary === 'aggressive') {
    let warmer = text.replace(/\./g, '! ').trim();
    if (!warmer.toLowerCase().includes('hey')) warmer = 'Hey! ' + warmer;
    rewrites.push({ label: '☀️ Warmer', text: warmer });
  }

  return rewrites.slice(0, 3);
}
