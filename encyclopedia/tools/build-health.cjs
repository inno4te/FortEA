// Builds encyclopedia/data/health.js from github.com/inno4te/health (data.js + data-ext.js).
global.window = {};
const fs = require("fs");
const src = process.argv[2], out = process.argv[3];
const vm = require("vm"); for (const f of ["data.js", "data-ext.js"]) vm.runInThisContext(fs.readFileSync(src + "/" + f, "utf8").replace(/^const /gm, "var "));
const W = window;
// Medicines: keep what each is for, brands, side effects and the safety note.
// Doses and herbal swaps are left out: dosing depends on age, weight and health.
const MEDS = W.MEDICINES.map(m => ({ id: m.id, cat: m.cat, name: m.name, brands: m.brands, use: m.use, sideEffects: m.sideEffects, note: m.note }));
const KJV = {
  "When you feel anxious or afraid": ["John 14:27", "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid."],
  "When you are exhausted or burned out": ["Matthew 11:28", "Come unto me, all ye that labour and are heavy laden, and I will give you rest."],
  "When you grieve or face loss": ["Psalm 34:18", "The LORD is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit."],
  "When you feel hopeless or depressed": ["Lamentations 3:22–23", "It is of the LORD's mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness."],
  "For resilience and perseverance": ["Philippians 4:13", "I can do all things through Christ which strengtheneth me."],
  "Trusting God in uncertainty": ["Proverbs 3:5–6", "Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths."],
  "On gratitude and worship": ["Psalm 150:6", "Let every thing that hath breath praise the LORD. Praise ye the LORD."],
  "On healing and physical wellbeing": ["3 John 1:2", "Beloved, I wish above all things that thou mayest prosper and be in health, even as thy soul prospereth."]
};
const SCRIPS = W.SCRIPTURES.map(s => {
  const k = KJV[s.theme];
  return { theme: s.theme, icon: s.icon, intro: s.intro, reflection: s.reflection, quote: k ? { ref: k[0], text: k[1] } : null,
    refs: s.verses.map(v => v.ref).filter(r => !k || r !== k[0]) };
});
const data = { TOPICS: W.TOPICS, PROPOSALS: W.PROPOSALS, HABITS: W.HABITS, REMEDIES: W.REMEDIES, SYSTEMS: W.SYSTEMS,
  AFRICAN_FOODS: W.AFRICAN_FOODS, COOKING_METHODS: W.COOKING_METHODS, QUIZZES: W.QUIZZES, MEDICINES: MEDS, SCRIPTURES: SCRIPS };
fs.writeFileSync(out, "/* Afya health data, from github.com/inno4te/health (Team21 Health Platform) by Innocent Forteh.\n   Built by tools/build-health.js. Medicine doses and herbal swaps are intentionally omitted. */\nwindow.FEA_HEALTH = " + JSON.stringify(data) + ";\n");
console.log("wrote", out, fs.statSync(out).size);
