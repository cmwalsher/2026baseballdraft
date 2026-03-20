import { useState, useMemo } from "react";

const DRAFT_SLOT_ADVICE = {
  "1-3": {
    label: "Picks 1–3",
    summary: "You land an elite talent but return late in round 2 (~pick 17-20). Prioritize a premium hitter. Take SP only if Skubal/Skenes fall.",
    r1: "Take best available: Judge, Witt, Soto, or Elly De La Cruz",
    r2: "You'll pick 18–20 — target Cal Raleigh, Gunnar Henderson, or Corbin Carroll",
    r3: "Fill gap from R2: SP anchor (Crochet/Yamamoto) or SB source",
    note: "Catcher in round 2 is viable here — Raleigh won't last to round 3 from this slot."
  },
  "4-7": {
    label: "Picks 4–7",
    summary: "The sweet spot. You get two quality picks on the turn (e.g., picks 5 & 6, or 4 & 7). Best position to stack two strong complementary players.",
    r1: "Ramirez, Henderson, Carroll, Caminero, Guerrero Jr., or Kurtz",
    r2: "On the turn: pair hitter+SP or hitter+hitter (Yamamoto, Sanchez, Schwarber, Lindor)",
    r3: "Round 3 should be Cal Raleigh or a top-5 SP",
    note: "If Raleigh is gone by your R3 pick, William Contreras (~55) is the fallback."
  },
  "8-10": {
    label: "Picks 8–10",
    summary: "Miss top tier but get back-to-back picks fast (e.g., picks 10 & 11). Exploit this by targeting two similarly valued players who slipped.",
    r1: "Caminero, Guerrero, Kurtz, Schwarber — whoever falls to you",
    r2: "Back-to-back: grab Skubal/Skenes/Crochet if available + a hitter",
    r3: "Cal Raleigh likely gone — grab William Contreras or Shea Langeliers",
    note: "The back-to-back picks at 10/11 are powerful — don't waste one on a reach."
  }
};

const PLAYERS = [
  // ===== ROUND 1 TIER =====
  { round: 1, pick_range: "1-3", name: "Aaron Judge", pos: "OF", team: "NYY", cons: 2, yahoo: 1, zips: "42 HR, 109 R, 9 SB, .300", note: "Anchor. Every category except SB.", flag: "lock", yahoo_gap: -1 },
  { round: 1, pick_range: "1-3", name: "Bobby Witt Jr.", pos: "SS", team: "KCR", cons: 3, yahoo: 3, zips: "28 HR, 99 R, 31 SB, .293", note: "Best overall profile in this format. SB + power + AVG.", flag: "lock", yahoo_gap: -0.4 },
  { round: 1, pick_range: "1-3", name: "Juan Soto", pos: "OF", team: "NYM", cons: 4, yahoo: 4, zips: "20 HR, 89 R, 5 SB, .285", note: "Low SB but elite AVG/OBP. R/RBI machine.", flag: "lock", yahoo_gap: 0.4 },
  { round: 1, pick_range: "1-5", name: "Tarik Skubal", pos: "SP", team: "DET", cons: 7, yahoo: 5, zips: "14W-9L, 199 IP, 10.94 K/9, 2.79 ERA", note: "ERA=FIP=2.79. Best SP projection. Only SP worth top-5.", flag: "lock", yahoo_gap: -1.8 },
  { round: 1, pick_range: "1-5", name: "Ronald Acuña Jr.", pos: "OF", team: "ATL", cons: 7, yahoo: 9, zips: ".218 AVG concern, but SB/power upside", note: "ZIPS conservative on AVG — health/return risk. Draft knowing AVG may drag.", flag: "monitor", yahoo_gap: 2.2 },
  { round: 1, pick_range: "1-5", name: "Elly De La Cruz", pos: "SS", team: "CIN", cons: 8, yahoo: 6, zips: "23 HR, 83 R, 38 SB, .263", note: "38 projected SB — highest in file. 26 errors (most in MLB). Accept E cost for SB dominance.", flag: "value", yahoo_gap: -1.6 },
  { round: 1, pick_range: "1-5", name: "Paul Skenes", pos: "SP", team: "PIT", cons: 9, yahoo: 8, zips: "14W-9L, 194 IP, 10.99 K/9, 2.92 ERA", note: "ERA=FIP=2.84. Legitimate top-2 pick overall.", flag: "lock", yahoo_gap: -1.2 },
  { round: 1, pick_range: "1-10", name: "Julio Rodriguez", pos: "OF", team: "SEA", cons: 10, yahoo: 10, zips: "30 HR, 85 R, 23 SB, .275", note: "Power+SB combo. Solid across all hitting cats.", flag: "lock", yahoo_gap: 0.4 },
  { round: 1, pick_range: "1-10", name: "Kyle Tucker", pos: "OF", team: "LAD", cons: 11, yahoo: 11, zips: "27 HR, 90 R, 18 SB, .271", note: "Consistent elite production. No weaknesses.", flag: "lock", yahoo_gap: -0.4 },
  { round: 1, pick_range: "1-10", name: "Garrett Crochet", pos: "SP", team: "BOS", cons: 12, yahoo: 12, zips: "14W-9L, 193 IP, 11.14 K/9, 3.02 ERA", note: "FIP 2.84 better than ERA — upside here. Third ace-tier SP.", flag: "lock", yahoo_gap: 0 },

  // ===== ROUND 2 TIER =====
  { round: 2, pick_range: "11-20", name: "Cal Raleigh", pos: "C", team: "SEA", cons: 13, yahoo: 13, zips: "38 HR, 85 R, .267", note: "Consensus #1 C by a wide margin. Don't let him slip past round 2.", flag: "lock", yahoo_gap: -0.2 },
  { round: 2, pick_range: "11-20", name: "Fernando Tatis Jr.", pos: "OF", team: "SD", cons: 13, yahoo: 18, zips: "30 HR, 94 R, 19 SB", note: "Yahoo undervalues by 5. SB + power combo.", flag: "value", yahoo_gap: 4.8 },
  { round: 2, pick_range: "11-20", name: "Gunnar Henderson", pos: "SS", team: "BAL", cons: 15, yahoo: 14, zips: "28 HR, 101 R, 24 SB, .311", note: ".311 AVG projection. 24 SB at SS. Only 10 errors — clean. Underrated.", flag: "value", yahoo_gap: -1.2 },
  { round: 2, pick_range: "11-20", name: "Corbin Carroll", pos: "OF", team: "ARI", cons: 16, yahoo: 19, zips: "27 HR, 91 R, 32 SB, .261", note: "32 SB projection. Yahoo undervalues by 3. Strong SB anchor.", flag: "value", yahoo_gap: 3.2 },
  { round: 2, pick_range: "11-20", name: "Junior Caminero", pos: "3B", team: "TB", cons: 17, yahoo: 15, zips: "22 HR, 71 R, 88 RBI", note: "18 errors — accept for the power profile.", flag: "lock", yahoo_gap: -1.6 },
  { round: 2, pick_range: "11-20", name: "Vladimir Guerrero Jr.", pos: "1B", team: "TOR", cons: 18, yahoo: 17, zips: "26 HR, 99 R, 6 SB, .270", note: "Elite R/RBI producer. Low SB but everything else.", flag: "lock", yahoo_gap: -1.2 },
  { round: 2, pick_range: "11-20", name: "Nick Kurtz", pos: "1B", team: "ATH", cons: 19, yahoo: 20, zips: "23 HR, 78 R", note: "10 errors (1B is clean). Breakout upside.", flag: "lock", yahoo_gap: 0.8 },
  { round: 2, pick_range: "11-20", name: "Kyle Schwarber", pos: "OF", team: "PHI", cons: 20, yahoo: 16, zips: "35 HR, 109 R, .234 AVG", note: "Yahoo overvalues by 4. HR/R machine but .234 AVG drags weekly. Know the trade-off.", flag: "monitor", yahoo_gap: -3.8 },

  // ===== ROUND 3 TIER =====
  { round: 3, pick_range: "21-30", name: "Jazz Chisholm Jr.", pos: "2B/3B", team: "NYY", cons: 22, yahoo: 23, zips: "26 HR, 70 R, 27 SB", note: "18 errors. SB + power at 2B is premium. Accept E drag.", flag: "value", yahoo_gap: 1.4 },
  { round: 3, pick_range: "21-30", name: "Jackson Chourio", pos: "OF", team: "MIL", cons: 22, yahoo: 22, zips: "24 HR, 83 R, 22 SB", note: "22 SB at age 21. Multi-cat producer.", flag: "lock", yahoo_gap: 0.4 },
  { round: 3, pick_range: "21-30", name: "Francisco Lindor", pos: "SS", team: "NYM", cons: 24, yahoo: 25, zips: "26 HR, 94 R, 13 SB, .259", note: "13 errors — cleaner than most SS. Consistent.", flag: "lock", yahoo_gap: 1.4 },
  { round: 3, pick_range: "21-30", name: "Pete Alonso", pos: "1B", team: "BAL", cons: 25, yahoo: 21, zips: "35 HR, 88 R, .254 AVG", note: "Yahoo overvalues by 4. HR/RBI only — .254 AVG is a weekly liability.", flag: "monitor", yahoo_gap: -3.6 },
  { round: 3, pick_range: "21-30", name: "Yoshinobu Yamamoto", pos: "SP", team: "LAD", cons: 25, yahoo: 24, zips: "11W-7L, 154 IP, 9.41 K/9, 3.45 ERA", note: "154 IP projection suggests team caution. Still elite when active.", flag: "lock", yahoo_gap: -0.8 },
  { round: 3, pick_range: "21-30", name: "Ketel Marte", pos: "2B", team: "ARI", cons: 27, yahoo: 27, zips: "16 HR, 78 R, 6 SB, .280", note: "Safe AVG anchor. Low SB but consistent.", flag: "lock", yahoo_gap: 0.2 },
  { round: 3, pick_range: "21-30", name: "Cristopher Sanchez", pos: "SP", team: "PHI", cons: 27, yahoo: 26, zips: "12W-8L, 172 IP, 8.53 K/9, 3.15 ERA", note: "Elite ERA/WHIP profile. Low K/9 won't win K cat alone but ratios are excellent.", flag: "lock", yahoo_gap: -1 },
  { round: 3, pick_range: "21-30", name: "Trea Turner", pos: "SS", team: "PHI", cons: 27, yahoo: 28, zips: "18 HR, 86 R, 26 SB, .300", note: ".300 AVG + 26 SB. Cleaner than most SS on errors.", flag: "lock", yahoo_gap: 1 },

  // ===== ROUND 4 TIER =====
  { round: 4, pick_range: "31-40", name: "Pete Crow-Armstrong", pos: "OF", team: "CHC", cons: 30, yahoo: 35, zips: "20 HR, 63 R, 27 SB", note: "27 SB projection. Yahoo undervalues by 5. SB + decent power.", flag: "value", yahoo_gap: 4.8 },
  { round: 4, pick_range: "31-40", name: "Manny Machado", pos: "3B", team: "SD", cons: 30, yahoo: 30, zips: "16 HR, 75 R, 16 errors", note: "16 errors — one of higher 3B totals. Consistent bat.", flag: "lock", yahoo_gap: -0.4 },
  { round: 4, pick_range: "31-40", name: "Yordan Alvarez", pos: "OF", team: "HOU", cons: 31, yahoo: 36, zips: "30 HR, 88 R, 88 RBI", note: "Yahoo undervalues by 5. Elite power/RBI. No SB but wins HR/RBI/R.", flag: "value", yahoo_gap: 5.4 },
  { round: 4, pick_range: "31-40", name: "James Wood", pos: "OF", team: "WSN", cons: 32, yahoo: 40, zips: "22 HR, 71 R, solid across board", note: "Yahoo undervalues by 8. Age-22 breakout candidate.", flag: "value", yahoo_gap: 7.6 },
  { round: 4, pick_range: "31-40", name: "Zach Neto", pos: "SS", team: "LAA", cons: 33, yahoo: 29, zips: "26 HR, 83 R, 27 SB, 11 errors", note: "Only 11 errors — cleaner SS. Yahoo overvalues slightly.", flag: "lock", yahoo_gap: -4.2 },
  { round: 4, pick_range: "31-40", name: "Hunter Brown", pos: "SP", team: "HOU", cons: 35, yahoo: 37, zips: "12W-9L, 184 IP, 9.99 K/9, 3.63 ERA", note: "Most projected IP among non-ace SPs. Workhorse.", flag: "lock", yahoo_gap: 1.6 },
  { round: 4, pick_range: "31-40", name: "Bryan Woo", pos: "SP", team: "SEA", cons: 36, yahoo: 34, zips: "12W-10L, 195 IP, 9.02 K/9, 3.59 ERA", note: "Highest IP projection in file (195). Innings anchor.", flag: "lock", yahoo_gap: -2.2 },
  { round: 4, pick_range: "31-40", name: "Matt Olson", pos: "1B", team: "ATL", cons: 36, yahoo: 32, zips: "31 HR, 86 R, 89 RBI", note: "Pure HR/RBI/R machine. No SB.", flag: "lock", yahoo_gap: -4.2 },
  { round: 4, pick_range: "31-40", name: "Bryce Harper", pos: "1B", team: "PHI", cons: 37, yahoo: 31, zips: "27 HR, 83 R, .273", note: "Yahoo overvalues by 6. Health history but elite talent.", flag: "monitor", yahoo_gap: -6.4 },
  { round: 4, pick_range: "31-40", name: "Brice Turang", pos: "2B", team: "MIL", cons: 45, yahoo: 51, zips: "10 HR, 77 R, 26 SB", note: "26 SB at 2B! Yahoo undervalues by 6. 10 errors — clean. SB value pick.", flag: "value", yahoo_gap: 5.8 },

  // ===== ROUND 5 TIER =====
  { round: 5, pick_range: "41-50", name: "Mason Miller", pos: "RP", team: "SD", cons: 42, yahoo: 47, zips: "32 SV, 2.35 ERA, 14.47 K/9, FIP 1.50", note: "Best reliever in baseball. FIP 1.50 — ERA undersells him. Grab your anchor closer.", flag: "lock", yahoo_gap: 4.8 },
  { round: 5, pick_range: "41-50", name: "Edwin Diaz", pos: "RP", team: "LAD", cons: 45, yahoo: 50, zips: "36 SV, 2.03 ERA, 12.38 K/9", note: "Most projected saves. On elite team. Locked situation.", flag: "lock", yahoo_gap: 5.2 },
  { round: 5, pick_range: "41-50", name: "Max Fried", pos: "SP", team: "NYY", cons: 45, yahoo: 44, zips: "Top-tier SP profile", note: "Elite SP on a winning team. Safe ratios.", flag: "lock", yahoo_gap: -1.4 },
  { round: 5, pick_range: "41-50", name: "Mookie Betts", pos: "SS", team: "LAD", cons: 46, yahoo: 38, zips: "Solid across all cats", note: "Yahoo overvalues by 8. Health/position risk. Know what you're getting.", flag: "monitor", yahoo_gap: -7.8 },
  { round: 5, pick_range: "41-50", name: "Wyatt Langford", pos: "OF", team: "TEX", cons: 46, yahoo: 55, zips: "22 HR, 78 R", note: "Yahoo undervalues by 9. Breakout profile.", flag: "value", yahoo_gap: 9.2 },
  { round: 5, pick_range: "41-50", name: "Logan Webb", pos: "SP", team: "SF", cons: 47, yahoo: 42, zips: "12W-8L, 169 IP, 10.98 K/9, 3.19 ERA", note: "MAJOR VALUE. Top-5 SP by ZIPS going as SP8. Yahoo slightly overvalues but consensus ADP is too low.", flag: "value", yahoo_gap: -5.2 },
  { round: 5, pick_range: "41-50", name: "Cole Ragans", pos: "SP", team: "KCR", cons: 49, yahoo: 49, zips: "14W-9L, 172 IP, 11.09 K/9, 3.20 ERA", note: "14 projected wins is elite. Ace-level K/9. Underrated.", flag: "value", yahoo_gap: 0.2 },
  { round: 5, pick_range: "41-50", name: "Jacob deGrom", pos: "SP", team: "TEX", cons: 50, yahoo: 52, zips: "11W-9L, 175 IP, 10.44 K/9, 3.52 ERA", note: "FIP 3.34 better than ERA. Elite K upside. Health only risk.", flag: "lock", yahoo_gap: 2.2 },

  // ===== ROUND 6 TIER =====
  { round: 6, pick_range: "51-60", name: "William Contreras", pos: "C", team: "MIL", cons: 55, yahoo: 57, zips: "20 HR, 74 R, .270", note: "If Raleigh is gone — this is your C. Solid across board.", flag: "lock", yahoo_gap: 1.6 },
  { round: 6, pick_range: "51-60", name: "Freddy Peralta", pos: "SP", team: "MIL", cons: 56, yahoo: 58, zips: "12W-8L, 190 IP, 8.32 K/9, 3.44 ERA", note: "ERA=FIP. Reliable projection. Volume innings.", flag: "lock", yahoo_gap: 1.8 },
  { round: 6, pick_range: "51-60", name: "Andres Munoz", pos: "RP", team: "SEA", cons: 57, yahoo: 66, zips: "28 SV, 2.64 ERA, 11.37 K/9", note: "Yahoo undervalues by 9. Locked closer, elite stuff. ERA=FIP.", flag: "value", yahoo_gap: 9.4 },
  { round: 6, pick_range: "51-60", name: "Jhoan Duran", pos: "RP", team: "PHI", cons: 62, yahoo: 72, zips: "29 SV, 4.34 ERA, 10.70 K/9", note: "Yahoo undervalues by 10. CAUTION: 4.34 ERA projection is high — will hurt ratios. Draft for saves only.", flag: "monitor", yahoo_gap: 10 },
  { round: 6, pick_range: "51-60", name: "Cade Smith", pos: "RP", team: "CLE", cons: 63, yahoo: 74, zips: "30 SV, 1.33 ERA, 11.35 K/9, FIP 1.55", note: "Yahoo undervalues by 11. LOWEST ERA in entire pitcher file. Dominant closer.", flag: "value", yahoo_gap: 10.8 },
  { round: 6, pick_range: "51-60", name: "Maikel Garcia", pos: "2B/3B/SS", team: "KCR", cons: 65, yahoo: 68, zips: "13 HR, 82 R, 26 SB", note: "26 SB with multi-position eligibility. Average error rate. Strong SB value.", flag: "value", yahoo_gap: 3.4 },
  { round: 6, pick_range: "51-60", name: "George Kirby", pos: "SP", team: "SEA", cons: 65, yahoo: 63, zips: "12W-10L, 176 IP, 1.71 BB/9, 3.51 ERA", note: "BEST BB/9 in entire pitcher file. Locks down WHIP every week.", flag: "value", yahoo_gap: -2 },
  { round: 6, pick_range: "51-60", name: "Dylan Cease", pos: "SP", team: "TOR", cons: 67, yahoo: 69, zips: "12W-9L, 178 IP, 10.57 K/9, 3.54 ERA", note: "High K/9. W/L record projects well.", flag: "lock", yahoo_gap: 1.8 },

  // ===== ROUND 7 TIER =====
  { round: 7, pick_range: "61-70", name: "CJ Abrams", pos: "SS", team: "WSN", cons: 68, yahoo: 86, zips: "13 HR, 19 SB", note: "Yahoo undervalues by 18. 22 errors in 2025 — E liability but SB upside. Value pick.", flag: "value", yahoo_gap: 18 },
  { round: 7, pick_range: "61-70", name: "Shea Langeliers", pos: "C", team: "ATH", cons: 69, yahoo: 64, zips: "25 HR, .267", note: "Fallback C if Raleigh + Contreras are gone. Power upside.", flag: "lock", yahoo_gap: -5 },
  { round: 7, pick_range: "61-70", name: "Joe Ryan", pos: "SP", team: "MIN", cons: 74, yahoo: 65, zips: "11W-9L, 173 IP, 9.86 K/9, 3.63 ERA / FIP 3.33", note: "FIP 3.33 vs ERA 3.63 — upside. Low BB/9. Yahoo overvalues slightly.", flag: "value", yahoo_gap: -8.8 },
  { round: 7, pick_range: "61-70", name: "Framber Valdez", pos: "SP", team: "HOU", cons: 74, yahoo: 71, zips: "12W-9L, 180 IP, 8.04 K/9, 3.72 ERA / FIP 3.43", note: "FIP 3.43 vs ERA 3.72 — will outperform. Ground ball king.", flag: "value", yahoo_gap: -3.2 },
  { round: 7, pick_range: "61-70", name: "Jesus Luzardo", pos: "SP", team: "PHI", cons: 74, yahoo: 80, zips: "12W-10L, 181 IP, 9.83 K/9, 3.57 ERA", note: "Yahoo undervalues by 6. Workhorse innings with K upside.", flag: "value", yahoo_gap: 5.8 },
  { round: 7, pick_range: "61-70", name: "Aroldis Chapman", pos: "RP", team: "BOS", cons: 84, yahoo: 100, zips: "Closer, locked BOS role", note: "Yahoo undervalues by 16. Velocity down slightly but still effective closer.", flag: "value", yahoo_gap: 16 },

  // ===== ROUND 8 TIER =====
  { round: 8, pick_range: "71-80", name: "David Bednar", pos: "RP", team: "NYY", cons: 84, yahoo: 93, zips: "33 SV, 3.25 ERA, 10.94 K/9", note: "Yahoo undervalues by 9. Locked closer on high-offense team.", flag: "value", yahoo_gap: 8.6 },
  { round: 8, pick_range: "71-80", name: "Devin Williams", pos: "RP", team: "NYM", cons: 91, yahoo: 104, zips: "32 SV, 3.13 ERA, 11.45 K/9", note: "Yahoo undervalues by 13. Great spring, analyst bullish on bounce-back.", flag: "value", yahoo_gap: 13.2 },
  { round: 8, pick_range: "71-80", name: "Nico Hoerner", pos: "2B", team: "CHC", cons: 91, yahoo: 97, zips: "8 HR, 19 SB, .270", note: "Only 4 errors in 2025 — lowest among MI. E-friendly + SB.", flag: "value", yahoo_gap: 5.6 },
  { round: 8, pick_range: "71-80", name: "Corey Seager", pos: "SS", team: "TEX", cons: 85, yahoo: 67, zips: "25 HR, 72 R, .276", note: "Only 4 errors — cleanest SS in file. Yahoo overvalues by 18. If healthy, elite.", flag: "monitor", yahoo_gap: -18.4 },
  { round: 8, pick_range: "71-80", name: "Eury Perez", pos: "SP", team: "MIA", cons: 94, yahoo: 118, zips: "10W-10L, 154 IP, 10.00 K/9, 3.91 ERA", note: "Yahoo undervalues by 24. Elite K/9. Breakout candidate.", flag: "value", yahoo_gap: 24.2 },
  { round: 8, pick_range: "71-80", name: "Sonny Gray", pos: "SP", team: "BOS", cons: 103, yahoo: 99, zips: "12W-10L, 181 IP, 9.83 K/9, 3.63 ERA / FIP 3.44", note: "ADP 103 for a 3.44 FIP starter. Major value. W/L record solid.", flag: "value", yahoo_gap: -4.4 },

  // ===== ROUND 9-10 TIER =====
  { round: 9, pick_range: "81-100", name: "Spencer Strider", pos: "SP", team: "ATL", cons: 106, yahoo: 124, zips: "10W-9L, 160 IP, 9.40 K/9, 3.61 ERA", note: "Yahoo undervalues by 18. Health risk priced in. Elite K upside if healthy.", flag: "value", yahoo_gap: 18.4 },
  { round: 9, pick_range: "81-100", name: "Raisel Iglesias", pos: "RP", team: "ATL", cons: 113, yahoo: 119, zips: "26 SV, 3.71 ERA, 9.72 K/9", note: "Closer situation is fragile — Robert Suarez lurking. Draft as saves source but monitor.", flag: "monitor", yahoo_gap: 6.4 },
  { round: 9, pick_range: "81-100", name: "Ryan Helsley", pos: "RP", team: "BAL", cons: 129, yahoo: 134, zips: "Locked closer, great spring", note: "Clean situation. Kittredge on IL = thinner setup corps but Helsley role secure.", flag: "lock", yahoo_gap: 5 },
  { round: 9, pick_range: "81-100", name: "Zack Wheeler", pos: "SP", team: "PHI", cons: 128, yahoo: 135, zips: "11W-7L, 155 IP, 10.34 K/9, 3.20 ERA", note: "BEST VALUE SP IN DRAFT. Top-12 ERA by ZIPS going in round 13. Health = only risk.", flag: "value", yahoo_gap: 6.6 },
  { round: 9, pick_range: "81-100", name: "Jeff Hoffman", pos: "RP", team: "TOR", cons: 136, yahoo: 141, zips: "26 SV, 4.19 ERA, FIP 4.33", note: "FIP 4.33 is a yellow flag. Draft for saves, not ratios. ERA will drag some weeks.", flag: "monitor", yahoo_gap: 4.8 },
  { round: 9, pick_range: "81-100", name: "Adley Rutschman", pos: "C", team: "BAL", cons: 150, yahoo: 174, zips: ".277 AVG, solid counting stats", note: "Yahoo undervalues by 24. Deep C option with strong AVG. Target if top-2 C gone.", flag: "value", yahoo_gap: 24.4 },

  // ===== ROUNDS 11-15: SV+H SETUP MEN TIER =====
  { round: 11, pick_range: "101-120", name: "Pete Fairbanks", pos: "RP", team: "MIA", cons: 150, yahoo: 168, zips: "Locked MIA closer", note: "Yahoo undervalues by 18. Clean closer situation. Starts building SV+H stack.", flag: "value", yahoo_gap: 17.8 },
  { round: 11, pick_range: "101-120", name: "Trevor Megill", pos: "RP", team: "MIL", cons: 151, yahoo: 166, zips: "11 SV, 3.42 ERA, 11.12 K/9", note: "Yahoo undervalues by 15. Co-closer with Uribe. Better spring = more saves. ERA/K profile strong.", flag: "value", yahoo_gap: 14.8 },
  { round: 11, pick_range: "101-120", name: "Daniel Palencia", pos: "RP", team: "CHC", cons: 148, yahoo: 158, zips: "Locked CHC closer, new splitter", note: "WBC dominance showed new splitter. Could jump elite tier this year.", flag: "value", yahoo_gap: 10 },
  { round: 12, pick_range: "111-120", name: "Sonny Gray", pos: "SP", team: "BOS", cons: 103, yahoo: 99, zips: "12W-10L, 3.63 ERA", note: "If not taken earlier — must grab here. ADP 103 for this profile is a gift.", flag: "value", yahoo_gap: -4.4 },
  { round: 12, pick_range: "111-130", name: "Brice Turang", pos: "2B", team: "MIL", cons: 45, yahoo: 51, zips: "26 SB, 10 errors", note: "If somehow still available — 26 SB pick at round 12 is a massive steal.", flag: "value", yahoo_gap: 5.8 },
  { round: 12, pick_range: "111-130", name: "Maikel Garcia", pos: "2B/SS", team: "KCR", cons: 65, yahoo: 68, zips: "26 SB", note: "If still available — 26 SB + multi-position = great value late.", flag: "value", yahoo_gap: 3.4 },

  // ===== ROUNDS 13-17: THE SV+H STACK =====
  { round: 14, pick_range: "131-150", name: "Griffin Jax", pos: "RP", team: "TB", cons: 229, yahoo: 257, zips: "#3 on SV+H list, top-3 stuff per analyst", note: "Yahoo undervalues by 28. TB closer by default. 15-20 saves + holds projected. Monster SV+H value.", flag: "value", yahoo_gap: 27.8 },
  { round: 15, pick_range: "141-160", name: "Chandler Simpson", pos: "OF", team: "TB", cons: 169, yahoo: 244, zips: "Elite SB specialist", note: "Yahoo undervalues by 75 picks. Pure SB in a format where SB wins weeks. Get him here.", flag: "value", yahoo_gap: 74.8 },
  { round: 15, pick_range: "141-160", name: "Abner Uribe", pos: "RP", team: "MIL", cons: 200, yahoo: 241, zips: "Co-closer MIL, holds volume", note: "Yahoo undervalues by 41. Co-closer with Megill. Even without saves = holds machine.", flag: "value", yahoo_gap: 41.2 },
  { round: 16, pick_range: "151-170", name: "Bryan Abreu", pos: "RP", team: "HOU", cons: 242, yahoo: 269, zips: "5 SV (interim), 3.24 ERA, 11.70 K/9", note: "Yahoo undervalues by 27. Hader on IL = immediate saves. Then elite holds all year.", flag: "value", yahoo_gap: 26.6 },
  { round: 16, pick_range: "151-170", name: "Jeremiah Estrada", pos: "RP", team: "SD", cons: 148, yahoo: 158, zips: "3.21 ERA, 11.09 K/9, 1.54 BB/9", note: "Best BB/9 among relievers. On best bullpen trio in baseball. Holds all year + ratios.", flag: "value", yahoo_gap: 10 },
  { round: 17, pick_range: "161-180", name: "Isaac Paredes", pos: "3B", team: "HOU", cons: 185, yahoo: 254, zips: "Power 3B", note: "Yahoo undervalues by 69. Only 5 errors in 2025 — cleanest 3B option available late.", flag: "value", yahoo_gap: 68.6 },
  { round: 17, pick_range: "161-180", name: "Adley Rutschman", pos: "C", team: "BAL", cons: 150, yahoo: 174, zips: ".277 AVG", note: "If somehow still available — premium C with AVG.", flag: "value", yahoo_gap: 24.4 },

  // ===== AVOID LIST =====
  { round: 99, pick_range: "AVOID", name: "Spencer Schwellenbach", pos: "SP", team: "ATL", cons: 278, yahoo: 123, zips: "7W-8L, 139 IP, 4.08 ERA, FIP 4.08", note: "AVOID. Yahoo overvalues by 155 picks. ZIPS: mediocre at every level. W/L record = net neutral at best. Biggest Yahoo trap in draft.", flag: "avoid", yahoo_gap: -154.6 },
  { round: 99, pick_range: "AVOID", name: "Hunter Greene", pos: "SP", team: "CIN", cons: 108, yahoo: 62, zips: "Inconsistent ratios", note: "AVOID. Yahoo overvalues by 46 picks. Biggest SP overvalue in file.", flag: "avoid", yahoo_gap: -45.6 },
  { round: 99, pick_range: "AVOID", name: "Matt Strahm", pos: "RP", team: "KCR", cons: 539, yahoo: 222, zips: "4.76 ERA, FIP 4.76", note: "AVOID. Worst ERA/FIP in reliever file. Yahoo overvalues by 317 picks. KC bullpen is a mess.", flag: "avoid", yahoo_gap: -317 },
  { round: 99, pick_range: "AVOID", name: "Tyler Rogers", pos: "RP", team: "TOR", cons: 570, yahoo: 211, zips: "Declining stuff", note: "AVOID. Yahoo overvalues by 359 picks. Rest-of-world has him at 570.", flag: "avoid", yahoo_gap: -359 },
  { round: 99, pick_range: "AVOID", name: "Alex Vesia", pos: "RP", team: "LAD", cons: 540, yahoo: 221, zips: "Behind Diaz on elite team", note: "AVOID. Yahoo overvalues by 319 picks. Minimal save/hold path behind Diaz + Scott.", flag: "avoid", yahoo_gap: -318.8 },
  { round: 99, pick_range: "AVOID", name: "Carlos Rodon", pos: "SP", team: "NYY", cons: 189, yahoo: 192, zips: "8W-10L, 4.02 ERA", note: "AVOID. 8W-10L projection. Actively loses you the Losses category.", flag: "avoid", yahoo_gap: 3 },
  { round: 99, pick_range: "AVOID", name: "Jhoan Duran", pos: "RP", team: "PHI", cons: 62, yahoo: 72, zips: "29 SV, 4.34 ERA", note: "CAUTION not full avoid — saves are real but 4.34 ERA will hurt ratios. Know the trade-off.", flag: "monitor", yahoo_gap: 10 },
  { round: 99, pick_range: "AVOID", name: "Paul Goldschmidt", pos: "1B", team: "STL", cons: 467, yahoo: 209, zips: "Decline phase", note: "AVOID. Yahoo overvalues by 258 picks. Aging, declining bat.", flag: "avoid", yahoo_gap: -258.2 },
];

const FLAG_CONFIG = {
  lock: { label: "LOCK", bg: "bg-emerald-500", text: "text-white" },
  value: { label: "VALUE", bg: "bg-sky-500", text: "text-white" },
  monitor: { label: "MONITOR", bg: "bg-amber-500", text: "text-white" },
  avoid: { label: "AVOID", bg: "bg-red-500", text: "text-white" },
};

const POS_COLORS = {
  SP: "bg-violet-900 text-violet-200",
  RP: "bg-blue-900 text-blue-200",
  C: "bg-orange-900 text-orange-200",
  "1B": "bg-yellow-900 text-yellow-200",
  "2B": "bg-teal-900 text-teal-200",
  "2B/3B": "bg-teal-900 text-teal-200",
  "2B/SS": "bg-teal-900 text-teal-200",
  "2B/3B/SS": "bg-teal-900 text-teal-200",
  "3B": "bg-lime-900 text-lime-200",
  SS: "bg-pink-900 text-pink-200",
  OF: "bg-cyan-900 text-cyan-200",
};

const getPosColor = (pos) => POS_COLORS[pos] || "bg-gray-700 text-gray-200";

export default function DraftBoard() {
  const [activeTab, setActiveTab] = useState("board");
  const [filterPos, setFilterPos] = useState("ALL");
  const [filterFlag, setFilterFlag] = useState("ALL");
  const [draftSlot, setDraftSlot] = useState("4-7");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedPlayer, setExpandedPlayer] = useState(null);

  const positions = ["ALL", "SP", "RP", "C", "1B", "2B", "3B", "SS", "OF"];
  const flags = ["ALL", "lock", "value", "monitor", "avoid"];

  const boardPlayers = useMemo(() => {
    return PLAYERS.filter(p => p.round !== 99).filter(p => {
      const posMatch = filterPos === "ALL" || p.pos.includes(filterPos);
      const flagMatch = filterFlag === "ALL" || p.flag === filterFlag;
      const searchMatch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return posMatch && flagMatch && searchMatch;
    });
  }, [filterPos, filterFlag, searchQuery]);

  const avoidPlayers = PLAYERS.filter(p => p.round === 99);

  const rounds = [...new Set(boardPlayers.map(p => p.round))].sort((a, b) => a - b);

  const slotInfo = DRAFT_SLOT_ADVICE[draftSlot];

  return (
    <div style={{ fontFamily: "'Georgia', serif", backgroundColor: "#0a0f1a", minHeight: "100vh", color: "#e8e0d0" }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #0a0f1a 0%, #1a2540 50%, #0a0f1a 100%)",
        borderBottom: "2px solid #c9a84c",
        padding: "24px 32px"
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 4, color: "#c9a84c", textTransform: "uppercase", marginBottom: 4 }}>2026 Fantasy Baseball</div>
            <h1 style={{ fontSize: 28, fontWeight: "bold", color: "#f0e6c8", margin: 0 }}>Draft Intelligence Board</h1>
            <div style={{ fontSize: 12, color: "#8a9ab5", marginTop: 4 }}>10-Team H2H Categories · R/HR/RBI/SB/E/AVG · W/L/K/ERA/WHIP/SV+H</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {["board", "slot", "avoids"].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} style={{
                padding: "8px 18px", borderRadius: 6, fontSize: 13, fontWeight: "bold",
                cursor: "pointer", border: "1px solid",
                backgroundColor: activeTab === tab ? "#c9a84c" : "transparent",
                borderColor: activeTab === tab ? "#c9a84c" : "#3a4a6a",
                color: activeTab === tab ? "#0a0f1a" : "#8a9ab5",
                textTransform: "capitalize", transition: "all 0.2s"
              }}>
                {tab === "board" ? "Draft Board" : tab === "slot" ? "Slot Strategy" : "Avoid List"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Draft Board Tab */}
      {activeTab === "board" && (
        <div style={{ padding: "24px 32px" }}>
          {/* Filters */}
          <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}>
            <input
              placeholder="Search player..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                padding: "8px 14px", borderRadius: 6, border: "1px solid #3a4a6a",
                backgroundColor: "#111827", color: "#e8e0d0", fontSize: 13, width: 180,
                outline: "none"
              }}
            />
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {positions.map(pos => (
                <button key={pos} onClick={() => setFilterPos(pos)} style={{
                  padding: "6px 12px", borderRadius: 6, fontSize: 12, cursor: "pointer",
                  border: "1px solid",
                  backgroundColor: filterPos === pos ? "#1e3a5f" : "transparent",
                  borderColor: filterPos === pos ? "#4a8ccc" : "#3a4a6a",
                  color: filterPos === pos ? "#7bbfff" : "#6a7a9a",
                  fontWeight: filterPos === pos ? "bold" : "normal"
                }}>{pos}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {flags.map(f => (
                <button key={f} onClick={() => setFilterFlag(f)} style={{
                  padding: "6px 12px", borderRadius: 6, fontSize: 12, cursor: "pointer",
                  border: "1px solid",
                  backgroundColor: filterFlag === f ? "#1a2a1a" : "transparent",
                  borderColor: filterFlag === f ? "#4a8c4a" : "#3a4a6a",
                  color: filterFlag === f ? "#8ccc8c" : "#6a7a9a",
                  fontWeight: filterFlag === f ? "bold" : "normal",
                  textTransform: "capitalize"
                }}>{f === "ALL" ? "All Tags" : f}</button>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
            {Object.entries(FLAG_CONFIG).map(([key, cfg]) => (
              <div key={key} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{
                  width: 10, height: 10, borderRadius: "50%",
                  backgroundColor: key === "lock" ? "#10b981" : key === "value" ? "#38bdf8" : key === "monitor" ? "#f59e0b" : "#ef4444"
                }} />
                <span style={{ fontSize: 11, color: "#8a9ab5", textTransform: "capitalize" }}>{key}</span>
              </div>
            ))}
            <div style={{ fontSize: 11, color: "#5a6a8a", marginLeft: 8 }}>· Blue = Yahoo undervalue · Red = Yahoo overvalue</div>
          </div>

          {/* Player Rows by Round */}
          {rounds.map(round => {
            const roundPlayers = boardPlayers.filter(p => p.round === round);
            if (!roundPlayers.length) return null;
            const roundLabel = round <= 10 ? `Round ${round}` : round <= 12 ? `Rounds 11–12` : round <= 15 ? `Rounds 13–15` : `Rounds 16–18`;
            return (
              <div key={round} style={{ marginBottom: 28 }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: 12, marginBottom: 12
                }}>
                  <div style={{
                    fontSize: 11, fontWeight: "bold", letterSpacing: 3,
                    color: "#c9a84c", textTransform: "uppercase"
                  }}>{roundLabel}</div>
                  <div style={{ flex: 1, height: 1, backgroundColor: "#1e2d45" }} />
                  <div style={{ fontSize: 11, color: "#4a5a7a" }}>Picks ~{roundPlayers[0].pick_range}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {roundPlayers.map((p, i) => {
                    const isExpanded = expandedPlayer === `${round}-${i}`;
                    const flagCfg = FLAG_CONFIG[p.flag];
                    const gapColor = p.yahoo_gap > 8 ? "#38bdf8" : p.yahoo_gap < -8 ? "#f87171" : "#6a7a9a";
                    return (
                      <div
                        key={i}
                        onClick={() => setExpandedPlayer(isExpanded ? null : `${round}-${i}`)}
                        style={{
                          backgroundColor: isExpanded ? "#141f35" : "#0d1626",
                          border: `1px solid ${isExpanded ? "#2a3f65" : "#1a2540"}`,
                          borderRadius: 8, padding: "10px 16px", cursor: "pointer",
                          transition: "all 0.15s",
                          borderLeft: `3px solid ${p.flag === "lock" ? "#10b981" : p.flag === "value" ? "#38bdf8" : p.flag === "monitor" ? "#f59e0b" : "#ef4444"}`
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                          {/* Rank */}
                          <div style={{ fontSize: 11, color: "#3a4a6a", width: 28, textAlign: "right", flexShrink: 0 }}>
                            {p.cons}
                          </div>
                          {/* Name */}
                          <div style={{ fontSize: 14, fontWeight: "bold", color: "#f0e6c8", minWidth: 160, flex: 1 }}>
                            {p.name}
                          </div>
                          {/* Team */}
                          <div style={{ fontSize: 11, color: "#5a6a8a", width: 32, flexShrink: 0 }}>{p.team}</div>
                          {/* Position */}
                          <div style={{
                            fontSize: 10, padding: "2px 7px", borderRadius: 4, fontWeight: "bold",
                            ...(() => {
                              const c = getPosColor(p.pos);
                              return { className: c };
                            })(),
                            backgroundColor: p.pos.includes("SP") ? "#2d1b69" : p.pos.includes("RP") ? "#1e3a5f" : p.pos === "C" ? "#3d2000" : p.pos.includes("OF") ? "#003d3d" : p.pos.includes("SS") ? "#3d003d" : "#1a3d1a",
                            color: "#d0c0ff",
                            flexShrink: 0
                          }}>{p.pos}</div>
                          {/* Yahoo gap */}
                          <div style={{ fontSize: 11, color: gapColor, width: 60, textAlign: "right", flexShrink: 0 }}>
                            {p.yahoo_gap > 0 ? `+${p.yahoo_gap.toFixed(0)}` : p.yahoo_gap.toFixed(0)} YHO
                          </div>
                          {/* Flag */}
                          <div style={{
                            fontSize: 9, padding: "2px 7px", borderRadius: 4, fontWeight: "bold",
                            backgroundColor: p.flag === "lock" ? "#064e3b" : p.flag === "value" ? "#0c4a6e" : p.flag === "monitor" ? "#451a03" : "#450a0a",
                            color: p.flag === "lock" ? "#6ee7b7" : p.flag === "value" ? "#7dd3fc" : p.flag === "monitor" ? "#fcd34d" : "#fca5a5",
                            flexShrink: 0, letterSpacing: 1
                          }}>{flagCfg.label}</div>
                          {/* Expand arrow */}
                          <div style={{ fontSize: 10, color: "#3a4a6a", flexShrink: 0 }}>{isExpanded ? "▲" : "▼"}</div>
                        </div>
                        {/* Expanded details */}
                        {isExpanded && (
                          <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #1a2540" }}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                              <div>
                                <div style={{ fontSize: 10, color: "#5a6a8a", marginBottom: 4, letterSpacing: 1 }}>ZIPS PROJECTION</div>
                                <div style={{ fontSize: 12, color: "#c9a84c" }}>{p.zips}</div>
                              </div>
                              <div>
                                <div style={{ fontSize: 10, color: "#5a6a8a", marginBottom: 4, letterSpacing: 1 }}>ADP: CONS {p.cons} · YAHOO {p.yahoo}</div>
                                <div style={{ fontSize: 12, color: gapColor }}>
                                  {p.yahoo_gap > 0 ? `Yahoo undervalues by ${p.yahoo_gap.toFixed(0)} picks` : p.yahoo_gap < 0 ? `Yahoo overvalues by ${Math.abs(p.yahoo_gap).toFixed(0)} picks` : "Yahoo ADP = consensus"}
                                </div>
                              </div>
                            </div>
                            <div style={{ marginTop: 10 }}>
                              <div style={{ fontSize: 10, color: "#5a6a8a", marginBottom: 4, letterSpacing: 1 }}>DRAFT NOTE</div>
                              <div style={{ fontSize: 12, color: "#b0b8c8", lineHeight: 1.5 }}>{p.note}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Draft Slot Strategy Tab */}
      {activeTab === "slot" && (
        <div style={{ padding: "24px 32px" }}>
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, letterSpacing: 3, color: "#c9a84c", textTransform: "uppercase", marginBottom: 12 }}>Select Your Draft Slot (update when known)</div>
            <div style={{ display: "flex", gap: 10 }}>
              {["1-3", "4-7", "8-10"].map(slot => (
                <button key={slot} onClick={() => setDraftSlot(slot)} style={{
                  padding: "12px 24px", borderRadius: 8, fontSize: 14, fontWeight: "bold",
                  cursor: "pointer", border: "2px solid",
                  backgroundColor: draftSlot === slot ? "#c9a84c" : "#0d1626",
                  borderColor: draftSlot === slot ? "#c9a84c" : "#2a3f65",
                  color: draftSlot === slot ? "#0a0f1a" : "#8a9ab5",
                  transition: "all 0.2s"
                }}>Picks {slot}</button>
              ))}
            </div>
          </div>

          <div style={{
            backgroundColor: "#0d1626", border: "1px solid #2a3f65",
            borderRadius: 12, padding: 24, marginBottom: 24,
            borderLeft: "4px solid #c9a84c"
          }}>
            <div style={{ fontSize: 18, fontWeight: "bold", color: "#f0e6c8", marginBottom: 8 }}>{slotInfo.label} Overview</div>
            <div style={{ fontSize: 14, color: "#b0b8c8", lineHeight: 1.6, marginBottom: 20 }}>{slotInfo.summary}</div>
            {[["Round 1 Target", slotInfo.r1], ["Round 2 Target", slotInfo.r2], ["Round 3 Target", slotInfo.r3]].map(([label, val]) => (
              <div key={label} style={{ marginBottom: 14, display: "flex", gap: 16 }}>
                <div style={{ fontSize: 11, color: "#c9a84c", letterSpacing: 2, textTransform: "uppercase", width: 120, flexShrink: 0, paddingTop: 2 }}>{label}</div>
                <div style={{ fontSize: 13, color: "#d0dae8", lineHeight: 1.5 }}>{val}</div>
              </div>
            ))}
            <div style={{
              marginTop: 16, padding: "12px 16px", backgroundColor: "#111827",
              borderRadius: 8, border: "1px solid #1e3a1e"
            }}>
              <div style={{ fontSize: 11, color: "#4a8c4a", letterSpacing: 2, marginBottom: 4 }}>💡 KEY NOTE</div>
              <div style={{ fontSize: 12, color: "#a0b0a0" }}>{slotInfo.note}</div>
            </div>
          </div>

          {/* Strategic principles */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {[
              { title: "SB Strategy", icon: "⚡", points: ["Elly De La Cruz (38 SB) — accept 26 E cost", "Bobby Witt Jr. (31 SB) — cleanest SS option", "Corbin Carroll (32 SB) — Yahoo undervalues", "Brice Turang (26 SB) — late round steal", "Chandler Simpson — pure SB, round 15-16"] },
              { title: "Pitching Plan", icon: "⚾", points: ["1 ace SP (rounds 1-3): Skubal/Skenes/Crochet", "1 SP anchor (rounds 5-6): Webb/Ragans/deGrom", "1 elite closer (rounds 5-7): Miller/Diaz/Munoz", "1 closer (rounds 8-9): Bednar/Williams/Smith", "Setup stack rounds 14-18: Jax/Megill/Uribe/Abreu"] },
              { title: "Errors (E) Management", icon: "🛡️", points: ["Elly DLC (26E) + Chisholm (18E) = high E roster", "Offset with: Hoerner (4E), Seager (4E), Paredes (5E)", "Avoid: Volpe (19E), Bichette (12E), Lindor (13E) late", "1B/OF slots are naturally low-error — use Util wisely", "Win E by building clean bench MI options"] },
              { title: "Format Edges", icon: "🎯", points: ["SV+H: Setup men vastly undervalued on Yahoo", "Losses count: Avoid Rodon/Pepiot/Schwellenbach", "AVG weekly: Schwarber (.234) hurts you some weeks", "George Kirby (1.71 BB/9) = weekly WHIP lock", "H2H: Counting stats volume matters — prioritize health"] },
            ].map(card => (
              <div key={card.title} style={{
                backgroundColor: "#0d1626", border: "1px solid #1e2d45",
                borderRadius: 10, padding: 18
              }}>
                <div style={{ fontSize: 14, fontWeight: "bold", color: "#f0e6c8", marginBottom: 12 }}>
                  {card.icon} {card.title}
                </div>
                {card.points.map((pt, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                    <div style={{ color: "#c9a84c", flexShrink: 0 }}>·</div>
                    <div style={{ fontSize: 12, color: "#8a9ab5", lineHeight: 1.4 }}>{pt}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Avoid List Tab */}
      {activeTab === "avoids" && (
        <div style={{ padding: "24px 32px" }}>
          <div style={{ fontSize: 11, letterSpacing: 3, color: "#ef4444", textTransform: "uppercase", marginBottom: 20 }}>
            Players to Fade or Avoid
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {avoidPlayers.map((p, i) => (
              <div key={i} style={{
                backgroundColor: "#0d1626", border: "1px solid #2a1515",
                borderRadius: 8, padding: "14px 18px",
                borderLeft: `3px solid ${p.flag === "avoid" ? "#ef4444" : "#f59e0b"}`
              }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
                  <div style={{ minWidth: 180 }}>
                    <div style={{ fontSize: 14, fontWeight: "bold", color: "#f0e6c8" }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: "#5a6a8a", marginTop: 2 }}>{p.pos} · {p.team}</div>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontSize: 11, color: "#c9a84c", marginBottom: 4 }}>ZIPS: {p.zips}</div>
                    <div style={{ fontSize: 12, color: "#f87171" }}>Yahoo ADP {p.yahoo} · Consensus {p.cons} · Gap: {p.yahoo_gap > 0 ? "+" : ""}{p.yahoo_gap}</div>
                  </div>
                  <div style={{ flex: 2, minWidth: 240 }}>
                    <div style={{ fontSize: 12, color: "#8a9ab5", lineHeight: 1.5 }}>{p.note}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{
            marginTop: 32, backgroundColor: "#0d1626",
            border: "1px solid #1e3a1e", borderRadius: 10, padding: 20
          }}>
            <div style={{ fontSize: 13, fontWeight: "bold", color: "#4a8c4a", marginBottom: 12 }}>
              💡 The Core Principle
            </div>
            <div style={{ fontSize: 13, color: "#8a9ab5", lineHeight: 1.8 }}>
              Yahoo ADP self-reinforces bad valuations. Your leaguemates are anchored to Yahoo rankings, which were built for standard saves-only roto leagues — not H2H categories with SV+H and Losses counting. Every time a leaguemate reaches for Schwellenbach in round 5 or Strahm in round 13, that's a free pick for you two rounds later. Let the Yahoo traps happen. Draft the consensus + format-adjusted value.
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{
        borderTop: "1px solid #1a2540", padding: "16px 32px",
        display: "flex", justifyContent: "space-between", alignItems: "center"
      }}>
        <div style={{ fontSize: 11, color: "#3a4a6a" }}>Data: ZIPS 2026 · FantasyPros ADP · 2025 Fielding · Closer Reports as of 3/20/26</div>
        <div style={{ fontSize: 11, color: "#3a4a6a" }}>Update draft slot 30min before draft · Yahoo ADP = opponent anchor</div>
      </div>
    </div>
  );
}
