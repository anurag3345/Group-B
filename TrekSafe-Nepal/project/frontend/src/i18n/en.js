export default {
  nav: ["Home", "Treks", "Safety tools", "Planner", "Sources"], menu: "Menu", close: "Close", language: "Language", skip: "Skip to content",
  title: "TrekSafe Nepal: safe Himalayan trek planning in your language",
  h1: "Plan Safe Himalayan Treks in Your Language", sub: "Day-by-day plans for Nepal, with every night’s altitude checked.",
  gen: "Generate plan", trek: "Trek", days: "Days", budget: "Budget (NPR)", season: "Season", fitness: "Fitness",
  seasons: { spring: "Spring (Mar to May)", autumn: "Autumn (Oct to Nov)", winter: "Winter (Dec to Feb)", monsoon: "Monsoon (Jun to Sep)" },
  levels: { beginner: "Beginner", intermediate: "Intermediate", fit: "Fit and experienced" },
  grades: { Beginner: "Beginner", Moderate: "Moderate", "High Altitude": "High altitude" },
  dayN: n => `Day ${n}`, daysN: n => (n === 1 ? "1 day" : `${n} days`), topNight: "Highest night", watchNights: n => (n === 1 ? "1 night to watch" : `${n} nights to watch`), noWatch: "No night breaks the rule",
  daysError: n => `Enter 1 to ${n} days.`, budgetError: "Enter a whole amount in rupees.",

  treksT: "Explore Nepal’s Most Popular Treks", minDays: n => `${n} days or more`, seeAll: "Compare all five",
  blurb: { "poon-hill": "A short Annapurna walk to a famous sunrise, through rhododendron forest.", "mardi-himal": "A quiet ridge route with close views of Machapuchare.", langtang: "A valley near Kathmandu with Tamang villages and glacier views.", abc: "Into the ring of peaks around the Annapurna Sanctuary.", ebc: "The Khumbu route to the foot of Everest. It needs careful acclimatization." },
  askT: "Ask in the language you think in", askLead: "Answers come from checked documents, with links to read yourself.",
  ruleT: "Above 3,000 m, sleep no more than 500 m higher than the night before.", ruleSource: "Wilderness Medical Society guideline, via the CDC Yellow Book", ruleTry: "Check a night",
  disc: "Planning aid only. Always confirm trail and medical decisions with a licensed guide.", photos: "Photo credits", walk: "Walk the route", pause: "Pause", photosNote: "Photographs are used under the licences listed here.", explore: "Explore", official: "Official sources", giveFb: "Give feedback",
  theme: "Theme", themes: { light: "Light", dark: "Dark" }, themeTo: { dark: "Dark theme", light: "Light theme" },

  tH: "Five treks on one altitude scale", tLead: "Each line shows where you sleep. The marked line is 3,000 m.", grade: "Grade", region: "Region", highPoint: "Highest point", shortest: "Shortest plan", perDay: "Cost per day", plan: name => `Plan ${name}`,
  trailT: "Langtang is open again", trailP: "The August 2026 flood damaged the road to Syabrubesi. TAAN reopened the valley on 22 October. Check access with NTB or TAAN before you go.", trailLink: "Read the notice",

  limitAt: m => `Limit for tonight: ${m}`,
  cT: "Check tonight’s altitude", last: "Last night (m)", tonight: "Tonight (m)",
  cEmpty: "Enter both altitudes, from 0 to 9,000 m.", cWatch: (g, m) => `Too high. That is ${g} up. Sleep at ${m} or lower, or stay another night first.`, cOk: g => `Within the rule. That is ${g} up.`, cLow: "Within the rule. The limit starts above 3,000 m.", cDown: "Going down or staying level is always fine.", cNote: "Feeling unwell matters more than any number.",
  uT: "If you feel unwell", uRows: [["Headache, plus nausea, dizziness, tiredness or bad sleep", "Stop climbing and rest. This may be altitude sickness (AMS)."], ["The same symptoms, getting worse", "Go down. Do not wait for morning to see if it passes."], ["Confusion, loss of balance, or breathless at rest", "Go down now and get medical help. This is an emergency."]], uSource: "CDC Yellow Book, high-altitude illness",
  pT: "Permits by trek", pHead: ["Trek", "Entry permit", "Commonly quoted fee"], pAcap: "Annapurna Conservation Area (ACAP)", pLang: "Langtang National Park", pSag: "Sagarmatha National Park, plus the Khumbu municipality permit", pPlus: "plus NPR 2,000 to 3,000",
  pNote: "A TIMS card is NPR 2,000 (NPR 1,000 for SAARC nationals). Some areas also require a licensed guide. Sources disagree on details, so confirm with the Nepal Tourism Board.", pLink: "Read the TIMS rules",

  plT: "Your plan", tabPlan: "Plan", tabAsk: "Ask the guide", within: a => `${a} under your budget`, over: a => `${a} over your budget`, costs: (d, x) => `${d} a day, plus about ${x} for permits`,
  notes: {
    too_short: p => `${p.days} days is too short for this trek. This is the shortest plan, ${p.min} days.`, rest_added: p => `Your extra time became a rest night at ${p.places.join(" and ")}.`, spare: p => (p.days === 1 ? "1 spare day at the end for weather or transport delays." : `${p.days} spare days at the end for weather or transport delays.`),
    winter: () => "Winter: expect snow, and closed lodges up high.", monsoon: () => "Monsoon: expect rain, leeches and cloud. Keep spare days.", beginner_high: () => "Not recommended for beginners without altitude experience.",
  },
  cols: ["Day", "Sleep at", "Altitude", "Change", "Check"], status: { safe: "OK", warn: "Watch", rest: "Rest", down: "Down", spare: "Spare" },
  watchHelp: "On a watch night you climb more than 500 m. Rest, drink water, and do not go higher with a headache.",
  dl: "Download PDF", share: "Copy link", copied: "Link copied", copyFail: "Copy the address from your browser bar.", pack: "Packing list", packed: (n, all) => `${n} of ${all} packed`,
  items: { boots: "Broken-in trekking boots", down: "Warm down jacket", shell: "Rain shell", headlamp: "Headlamp and spare batteries", water: "Water purification tablets", firstaid: "First-aid kit and altitude medicine (ask a doctor)", sun: "Sunscreen, sunglasses and hat", papers: "Passport copies, TIMS card and permits", layers: "Light layers", sunhat: "Sun hat", fleece: "Mid-weight fleece", bag10: "Sleeping bag rated to −10 °C", gloves: "Insulated gloves", crampons: "Crampons for high passes", poncho: "Poncho and pack cover", leech: "Leech socks", bag15: "Sleeping bag rated to −15 °C", diamox: "Talk to a doctor about Diamox", buffer: "Spare days for extra rest" },
  retry: "Try again", loading: "Loading", errors: { offline: "The server did not answer. Check your connection and try again.", busy: "Too many questions at once. Wait a minute and try again.", server: "Something went wrong on the server. Try again." },

  guide: "TrekSafe guide", greet: "Namaste! Ask me anything about trekking in Nepal.", ph: "Ask about permits, season, altitude…", ask: "Ask", you: "You", search: "Searching the documents…", clear: "Clear chat", src: "Sources",
  examples: ["Which trek suits a beginner?", "What permits do I need?", "What does altitude sickness feel like?"], offline: "The AI is offline, so you will see sentences from the documents, in English.", chatDisc: "AI-generated. Confirm safety decisions with a licensed guide.",

  sH: "Where the answers come from", sLead: (d, p) => `The guide searches ${p} passages from ${d} documents.`, sCols: ["Document", "Topic", "Passages"], checked: "Checked by the team", sNote: "Costs, seasons and packing come from trekking companies, not official sources. Treat them as planning figures.",
  topics: { route: "Routes", permits: "Permits", costs: "Costs", packing: "Packing", seasons: "Seasons", altitude_safety: "Altitude", verified: "Safety" },
  fbT: "Rate your experience", fbStars: n => (n === 1 ? "1 star" : `${n} stars`), fbPh: "What should we improve? (optional)", fbSend: "Send feedback", fbOk: "Thank you. Your feedback was received.", fbPick: "Choose a rating first.",
};
