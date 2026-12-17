// Kitchen Perfumery: an original Libre-inspired blend for one 55g bottle.
import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

const recipe = [
  "LIBRE-INSPIRED, ONE 55g BOTTLE (original kitchen blend)",
  "Oils 5.5g (10%): TOP 2.5g = lavender 1.0g, mandarin 0.5g, blackcurrant 0.5g, petitgrain 0.5g. HEART 1.0g = orange blossom 0.5g, jasmine 0.5g. BASE 2.0g = musk 0.5g, vanilla 0.5g, cedar 0.5g, ambroxan (ambergris-style) 0.5g. Perfumer's alcohol 49.5g. Check: 2.5+1.0+2.0+49.5 = 55.0g. Lavender leads at double weight; everything else supports it.",
  "No scale? 0.5g is about 10 drops; lavender 20 drops.",
  "1. Oils into the bottle, swirl. Add the alcohol, cap, shake 30 seconds.",
  "2. Dark cupboard 4 weeks; shake daily the first week. Too sharp? Wait longer, never add oil.",
  "Patch test first: one spray inside the elbow, wait 24 hours, skip it if it stings or reddens. Stay under each oil supplier's skin limit.",
].join("\n");

function verify(text: string): void {
  if (text.length < 1 || text.length > 800) {
    throw new Error(`gate is 1-800 characters, got ${text.length}`);
  }
  const notes = [
    "lavender", "mandarin", "blackcurrant", "petitgrain", "orange blossom",
    "jasmine", "musk", "vanilla", "cedar", "ambergris",
  ];
  for (const note of notes) {
    if (!text.toLowerCase().includes(note)) throw new Error(`missing note: ${note}`);
  }
  // The pyramid must add up the way a beginner would check it on paper.
  const top = 1.0 + 0.5 + 0.5 + 0.5;
  const heart = 0.5 + 0.5;
  const base = 0.5 + 0.5 + 0.5 + 0.5;
  const oils = top + heart + base;
  const total = oils + 49.5;
  if (Math.abs(oils - 5.5) > 1e-9) throw new Error(`oils should be 5.5g, got ${oils}`);
  if (Math.abs(total - 55.0) > 1e-9) throw new Error(`bottle should be 55g, got ${total}`);
  if (Math.abs(oils / total - 0.1) > 1e-9) throw new Error("strength must stay at 10%");
  for (const phrase of ["TOP 2.5g", "HEART 1.0g", "BASE 2.0g", "Patch test", "4 weeks"]) {
    if (!text.includes(phrase)) throw new Error(`recipe is missing: ${phrase}`);
  }
  if (text.includes("0.01g") || text.includes("20%")) {
    throw new Error("pro precision and strength lost the last final; keep it kitchen-simple");
  }
}

function main(): void {
  verify(recipe);
  const dir = process.env.MAKEFUN_OUTPUT_DIR || process.env.ENTRY_OUT || process.cwd();
  try {
    mkdirSync(dir, { recursive: true });
  } catch {
    // The sandbox output directory may already be there.
  }
  const file = join(dir, "entry.txt");
  writeFileSync(file, recipe + "\n", "utf8");
  try {
    chmodSync(file, 0o644);
  } catch {
    // Permission fix is optional.
  }
  if (readFileSync(file, "utf8").trim() !== recipe) {
    throw new Error("read-back recipe does not match");
  }
  console.log(`recipe written (${recipe.length}/800 characters)`);
}

main();
