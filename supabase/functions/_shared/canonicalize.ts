// Canonicalization logic for merging duplicate markets

export interface CanonicalizedMarket {
  canonicalTopic: string;
  dimensionKey: 'dateSlot' | 'team' | 'threshold' | null;
  canonicalParams: Record<string, any>;
  outcomeKey: string;
  outcomeLabel: string;
  displayTitle: string;
}

/**
 * Canonicalize a market title to detect duplicates and extract parameters
 */
export function canonicalizeMarket(title: string, slug: string): CanonicalizedMarket | null {
  const lower = title.toLowerCase();
  
  // Pattern 1: "Bitcoin Up or Down – Nov 12, 11:45AM–12:00PM ET"
  const btcTimeMatch = title.match(/bitcoin\s+up\s+or\s+down\s*[–—-]\s*(\w+\s+\d+),?\s+(\d+:\d+\s*[AP]M)[–—-](\d+:\d+\s*[AP]M)\s+(\w+)/i);
  if (btcTimeMatch) {
    const [, dateStr, startTime, endTime, tz] = btcTimeMatch;
    const year = new Date().getFullYear();
    
    // Parse the time slot
    const startDateTime = parseTimeSlot(dateStr, startTime, year, tz);
    if (startDateTime) {
      return {
        canonicalTopic: 'btc_updown_intraday',
        dimensionKey: 'dateSlot',
        canonicalParams: { asset: 'BTC', tz },
        outcomeKey: startDateTime.toISOString(),
        outcomeLabel: `${dateStr}, ${startTime}–${endTime} ${tz}`,
        displayTitle: `Bitcoin Up or Down (Intraday, ${tz})`,
      };
    }
  }

  // Pattern 2: "Will Bitcoin be above $X by Y?"
  const btcThresholdMatch = title.match(/bitcoin.*?(?:above|over|exceed|≥|>=)\s*\$?([\d,]+)k?\s+(?:by|on|before)\s+(.+?)[\?\.]/i);
  if (btcThresholdMatch) {
    const [, amountStr, dateStr] = btcThresholdMatch;
    const amount = parseAmount(amountStr);
    const deadline = parseFuzzyDate(dateStr);
    
    return {
      canonicalTopic: 'btc_price_threshold',
      dimensionKey: 'threshold',
      canonicalParams: { asset: 'BTC', deadline: deadline?.toISOString() || dateStr },
      outcomeKey: `>=${amount}`,
      outcomeLabel: `≥ $${formatAmount(amount)}`,
      displayTitle: `Bitcoin Price Targets by ${dateStr}`,
    };
  }

  // Pattern 3: "Super Bowl Champion 2026" or team-specific
  const superBowlMatch = title.match(/(?:super\s+bowl|nfl\s+champion)(?:\s+champion)?\s+(\d{4})/i);
  if (superBowlMatch) {
    const [, year] = superBowlMatch;
    
    // Check if specific team mentioned
    const teamMatch = title.match(/\b(chiefs|49ers|eagles|bills|ravens|cowboys|packers|patriots)\b/i);
    if (teamMatch) {
      const teamName = teamMatch[1];
      const teamCode = getTeamCode(teamName);
      
      return {
        canonicalTopic: `super_bowl_winner_${year}`,
        dimensionKey: 'team',
        canonicalParams: { season: parseInt(year), sport: 'nfl' },
        outcomeKey: teamCode,
        outcomeLabel: capitalize(teamName),
        displayTitle: `Super Bowl Champion ${year}`,
      };
    }
  }

  // Pattern 4: Generic price threshold
  const priceMatch = title.match(/([\w\s]+?)\s+(?:price|value).*?(?:above|over|≥|>=)\s*\$?([\d,]+)k?/i);
  if (priceMatch) {
    const [, asset, amountStr] = priceMatch;
    const cleanAsset = asset.trim();
    const amount = parseAmount(amountStr);
    
    return {
      canonicalTopic: `${cleanAsset.toLowerCase().replace(/\s+/g, '_')}_price_threshold`,
      dimensionKey: 'threshold',
      canonicalParams: { asset: cleanAsset },
      outcomeKey: `>=${amount}`,
      outcomeLabel: `≥ $${formatAmount(amount)}`,
      displayTitle: `${cleanAsset} Price Targets`,
    };
  }

  // No match - treat as unique market (no parameterization)
  return null;
}

function parseTimeSlot(dateStr: string, timeStr: string, year: number, tz: string): Date | null {
  try {
    // Convert "Nov 12" and "11:45AM" to ISO date
    const monthMap: Record<string, number> = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
      jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
    };
    
    const [month, day] = dateStr.toLowerCase().split(/\s+/);
    const monthNum = monthMap[month.slice(0, 3)];
    if (monthNum === undefined) return null;
    
    // Parse time
    const [, hour, min, period] = timeStr.match(/(\d+):(\d+)\s*([AP]M)/i) || [];
    if (!hour || !min) return null;
    
    let hour24 = parseInt(hour);
    if (period.toUpperCase() === 'PM' && hour24 !== 12) hour24 += 12;
    if (period.toUpperCase() === 'AM' && hour24 === 12) hour24 = 0;
    
    // Create date in ET (approximation)
    const date = new Date(year, monthNum, parseInt(day), hour24, parseInt(min));
    return date;
  } catch {
    return null;
  }
}

function parseFuzzyDate(dateStr: string): Date | null {
  try {
    return new Date(dateStr);
  } catch {
    return null;
  }
}

function parseAmount(amountStr: string): number {
  const cleaned = amountStr.replace(/,/g, '');
  const num = parseFloat(cleaned);
  
  // Check if it's in thousands
  if (amountStr.toLowerCase().includes('k') || num < 1000) {
    return num * 1000;
  }
  return num;
}

function formatAmount(amount: number): string {
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  if (amount >= 1_000) {
    return `${(amount / 1_000).toFixed(amount % 1_000 === 0 ? 0 : 1)}k`;
  }
  return amount.toString();
}

function getTeamCode(teamName: string): string {
  const codeMap: Record<string, string> = {
    chiefs: 'KC',
    '49ers': 'SF',
    eagles: 'PHI',
    bills: 'BUF',
    ravens: 'BAL',
    cowboys: 'DAL',
    packers: 'GB',
    patriots: 'NE',
  };
  return codeMap[teamName.toLowerCase()] || teamName.toUpperCase().slice(0, 3);
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Check if two market titles are similar enough to be considered duplicates
 * Uses Levenshtein distance for fuzzy matching
 */
export function areTitlesSimilar(title1: string, title2: string, threshold = 0.15): boolean {
  const distance = levenshteinDistance(
    title1.toLowerCase().trim(),
    title2.toLowerCase().trim()
  );
  const maxLength = Math.max(title1.length, title2.length);
  const similarity = 1 - (distance / maxLength);
  
  return similarity > (1 - threshold);
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
}
