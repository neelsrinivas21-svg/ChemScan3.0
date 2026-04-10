import { useState } from "react";

const API_URL = "https://api.anthropic.com/v1/messages";
const MODEL   = "claude-sonnet-4-20250514";

const C = {
  teal:   "#0097a7",
  orange: "#e65100",
  yellow: "#f9a825",
  pink:   "#c2185b",
  blue:   "#1565c0",
  purple: "#6a1b9a",
  green:  "#2e7d32",
  red:    "#c62828",
  indigo: "#283593",
};
const COLOR_LIST = Object.values(C);

const FOOD_CHIPS = [
  { label:"🍪 Oreo Cookies",    value:"Oreo Cookies" },
  { label:"🍎 Apple",           value:"Apple" },
  { label:"🍜 Instant Noodles", value:"Instant Noodles" },
  { label:"🥤 Coca-Cola",       value:"Coca-Cola" },
  { label:"🥑 Avocado",         value:"Avocado" },
  { label:"🍞 White Bread",     value:"White Bread" },
  { label:"🥬 Spinach",         value:"Spinach" },
  { label:"🌭 Hot Dogs",        value:"Hot Dogs" },
];

const HEALTH_CHIPS = [
  { label:"💉 Diabetes",        value:"Diabetes Type 2" },
  { label:"❤️ Hypertension",    value:"Hypertension" },
  { label:"🔬 PCOS",            value:"PCOS" },
  { label:"🩸 Anemia",          value:"Anemia" },
  { label:"🦋 Thyroid Disorder",value:"Thyroid disorder" },
  { label:"🫃 IBS",             value:"IBS irritable bowel syndrome" },
  { label:"🫘 Kidney Disease",  value:"Kidney disease" },
  { label:"⚖️ Obesity",         value:"Obesity" },
];

/* ── helpers ── */
function arr(v)  { return Array.isArray(v) ? v : []; }
function str(v)  { return v && typeof v === "string" ? v : ""; }
function num(v)  { return typeof v === "number" && !isNaN(v) ? v : null; }
function bool(v) { return v === true; }

/* ── prompts ── */
function foodPrompt(food) {
  return (
    "You are ChemScan, an expert food chemist and nutritionist. Analyze this food: " + food + "\n\n" +
    "OUTPUT: Return ONLY a single valid JSON object. No markdown. No code fences. No comments. No extra text whatsoever.\n\n" +
    "EXACT SCHEMA (replace ALL placeholder values with real data):\n" +
    "{\n" +
    '  "foodName": "string",\n' +
    '  "healthStatus": "healthy",\n' +
    '  "isHealthy": true,\n' +
    '  "safetyScore": 8,\n' +
    '  "overview": "2-3 sentence scientific overview",\n' +
    '  "ingredients": [\n' +
    '    { "name":"string", "chemicalName":"string", "formula":"string", "function":"string", "risk":"low", "hazard":"string" }\n' +
    '  ],\n' +
    '  "compounds": [ { "name":"string", "role":"string", "amount":"string" } ],\n' +
    '  "nutritionFacts": {\n' +
    '    "servingSize": "string e.g. 100g",\n' +
    '    "calories": 0,\n' +
    '    "totalFat": { "amount": 0, "unit": "g", "dailyValue": 0 },\n' +
    '    "saturatedFat": { "amount": 0, "unit": "g", "dailyValue": 0 },\n' +
    '    "transFat": { "amount": 0, "unit": "g" },\n' +
    '    "cholesterol": { "amount": 0, "unit": "mg", "dailyValue": 0 },\n' +
    '    "sodium": { "amount": 0, "unit": "mg", "dailyValue": 0 },\n' +
    '    "totalCarbohydrate": { "amount": 0, "unit": "g", "dailyValue": 0 },\n' +
    '    "dietaryFiber": { "amount": 0, "unit": "g", "dailyValue": 0 },\n' +
    '    "totalSugars": { "amount": 0, "unit": "g" },\n' +
    '    "addedSugars": { "amount": 0, "unit": "g", "dailyValue": 0 },\n' +
    '    "protein": { "amount": 0, "unit": "g" },\n' +
    '    "vitaminD": { "amount": 0, "unit": "mcg", "dailyValue": 0 },\n' +
    '    "calcium": { "amount": 0, "unit": "mg", "dailyValue": 0 },\n' +
    '    "iron": { "amount": 0, "unit": "mg", "dailyValue": 0 },\n' +
    '    "potassium": { "amount": 0, "unit": "mg", "dailyValue": 0 }\n' +
    '  },\n' +
    '  "advantages": ["string"],\n' +
    '  "disadvantages": [],\n' +
    '  "nutritionHighlights": ["string"]\n' +
    "}\n\n" +
    "CRITICAL RULES:\n" +
    "1. healthStatus must be exactly: healthy | moderate | unhealthy\n" +
    "2. isHealthy must be boolean true or false\n" +
    "3. safetyScore must be an INTEGER from 1 to 10 where 10=perfectly safe, 1=very dangerous, for the food AS A WHOLE\n" +
    "4. If healthStatus=healthy or isHealthy=true → disadvantages MUST be []\n" +
    "5. If healthStatus=moderate or unhealthy → fill disadvantages with 3-5 real risks\n" +
    "6. Include 5-8 real ingredients with accurate chemistry\n" +
    "7. risk field must be: low | medium | high\n" +
    "8. nutritionFacts must have REAL numeric values for this food, not zeros — use accurate data\n" +
    "9. dailyValue fields are percentages (integers 0-100+)\n" +
    "10. Do NOT use placeholder text like '...'"
  );
}

function healthPrompt(condition) {
  return (
    "You are ChemScan Health Advisor, a clinical dietitian AI. Condition: " + condition + "\n\n" +
    "OUTPUT: Return ONLY a single valid JSON object. No markdown. No code fences. No extra text.\n\n" +
    "SCHEMA:\n" +
    "{\n" +
    '  "condition": "string",\n' +
    '  "overview": "2-3 sentences",\n' +
    '  "severity": "mild",\n' +
    '  "eatFoods": [ { "emoji":"string", "name":"string", "reason":"string", "nutrient":"string" } ],\n' +
    '  "avoidFoods": [ { "emoji":"string", "name":"string", "reason":"string" } ],\n' +
    '  "lifestyleTips": ["string"],\n' +
    '  "keyNutrients": [ { "nutrient":"string", "role":"string", "sources":"string" } ],\n' +
    '  "warningSign": "string"\n' +
    "}\n\n" +
    "RULES: severity=mild|moderate|serious, 8-10 eatFoods, 5-6 avoidFoods, 5 lifestyleTips, 4 keyNutrients. Be medically accurate."
  );
}

/* ── API call ── */
async function callClaude(prompt) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": "",
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2500,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) throw new Error("API error " + res.status);
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || "Unknown API error");
  const raw = arr(data.content).map(function(b) { return b.type === "text" ? b.text : ""; }).join("");
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON in response. Please try again.");
  try { return JSON.parse(match[0]); }
  catch(e) { throw new Error("JSON parse error: " + e.message); }
}

/* ════════════════════════════════════════════
   SAFETY SCALE  (pH-style)
════════════════════════════════════════════ */
function SafetyScale({ score }) {
  // score: 1-10 where 10=safest, 1=most dangerous
  const s = Math.max(1, Math.min(10, Math.round(score || 5)));

  // Build the 10-segment gradient bar: green → yellow → red (left=safe, right=danger)
  const segments = [
    "#00c853","#43d655","#76e054","#aae837",  // 1-4: safe greens
    "#ffee00","#ffcc00",                       // 5-6: caution yellows
    "#ff9100","#ff6d00",                       // 7-8: warning oranges
    "#f44336","#b71c1c",                       // 9-10: danger reds
  ];

  // Marker position: score 10 = far left (0%), score 1 = far right (100%)
  const pct = ((10 - s) / 9) * 100;

  const labels = [
    { pos:0,   text:"SAFEST",    color:"#2e7d32" },
    { pos:50,  text:"MODERATE",  color:"#f57f17" },
    { pos:100, text:"DANGEROUS", color:"#b71c1c" },
  ];

  const zoneLabel = s >= 8 ? { text:"Very Safe",    color:"#2e7d32", bg:"#e8f5e9" }
                  : s >= 6 ? { text:"Generally Safe",color:"#388e3c", bg:"#f1f8e9" }
                  : s >= 4 ? { text:"Moderate Risk", color:"#f57f17", bg:"#fff3e0" }
                  : s >= 2 ? { text:"High Risk",     color:"#e64a19", bg:"#fbe9e7" }
                  :          { text:"Very Dangerous", color:"#b71c1c", bg:"#ffebee" };

  return (
    <div style={{
      background:"#fff", border:"1.5px solid #e0e0e0",
      borderRadius:16, padding:"1.5rem 2rem",
      marginBottom:"1rem",
      boxShadow:"0 2px 12px rgba(0,0,0,0.06)",
    }}>
      {/* Title row */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1.2rem", flexWrap:"wrap", gap:"0.5rem" }}>
        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:10, letterSpacing:3, textTransform:"uppercase", color:"#888" }}>
          🛡️ Overall Safety Scale
        </div>
        <div style={{
          display:"inline-flex", alignItems:"center", gap:8,
          padding:"5px 16px", borderRadius:100,
          background:zoneLabel.bg, border:"1.5px solid " + zoneLabel.color + "44",
          color:zoneLabel.color, fontWeight:700, fontSize:13,
          fontFamily:"'DM Sans',sans-serif",
        }}>
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:16, fontWeight:900 }}>{s}</span>
          <span style={{ fontSize:11, opacity:0.7 }}>/10</span>
          <span>·</span>
          {zoneLabel.text}
        </div>
      </div>

      {/* The scale bar */}
      <div style={{ position:"relative", marginBottom:"0.5rem" }}>

        {/* Gradient bar */}
        <div style={{
          height:28, borderRadius:14,
          background:"linear-gradient(90deg," +
            "#00c853 0%,#76e054 20%,#aae837 30%," +
            "#ffee00 40%,#ffcc00 50%," +
            "#ff9100 65%,#ff6d00 78%," +
            "#f44336 88%,#b71c1c 100%)",
          position:"relative",
          boxShadow:"inset 0 2px 6px rgba(0,0,0,0.15)",
        }}>
          {/* Tick marks at each tenth */}
          {[0,1,2,3,4,5,6,7,8,9,10].map(function(t) {
            return (
              <div key={t} style={{
                position:"absolute",
                left: (t / 10 * 100) + "%",
                top:0, bottom:0,
                width:1,
                background:"rgba(255,255,255,0.3)",
                transform:"translateX(-50%)",
              }} />
            );
          })}

          {/* Marker triangle + line */}
          <div style={{
            position:"absolute",
            left: pct + "%",
            top:"50%",
            transform:"translate(-50%,-50%)",
            display:"flex", flexDirection:"column", alignItems:"center",
            pointerEvents:"none",
          }}>
            {/* The pointer diamond */}
            <div style={{
              width:22, height:22, borderRadius:4,
              background:"#fff",
              border:"3px solid #1a1a1a",
              transform:"rotate(45deg)",
              boxShadow:"0 2px 8px rgba(0,0,0,0.3)",
            }} />
          </div>
        </div>

        {/* Number labels below bar */}
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:6 }}>
          {[10,9,8,7,6,5,4,3,2,1].map(function(n) {
            return (
              <div key={n} style={{
                fontFamily:"'Space Mono',monospace",
                fontSize:10, fontWeight:700,
                color: n === s ? "#1a1a1a" : "#bbb",
                textAlign:"center", flex:1,
                transition:"color 0.2s",
              }}>{n}</div>
            );
          })}
        </div>
      </div>

      {/* Zone labels */}
      <div style={{ display:"flex", justifyContent:"space-between", marginTop:2 }}>
        {labels.map(function(l) {
          return (
            <div key={l.pos} style={{
              fontFamily:"'Space Mono',monospace",
              fontSize:9, letterSpacing:1, fontWeight:700,
              color:l.color, textTransform:"uppercase",
              textAlign: l.pos === 0 ? "left" : l.pos === 100 ? "right" : "center",
              flex:1,
            }}>{l.text}</div>
          );
        })}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   NUTRITION FACTS PANEL  (FDA label style)
════════════════════════════════════════════ */
function NutritionFacts({ facts }) {
  if (!facts || typeof facts !== "object") return null;

  function DVBar({ pct }) {
    if (pct === null || pct === undefined) return null;
    const p = Math.min(100, Math.max(0, pct));
    const color = p < 10 ? "#4caf50" : p < 20 ? "#ff9800" : "#f44336";
    return (
      <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:3 }}>
        <div style={{ flex:1, height:5, borderRadius:3, background:"#f0f0f0", overflow:"hidden" }}>
          <div style={{ width:p+"%", height:"100%", background:color, borderRadius:3, transition:"width 0.4s ease" }} />
        </div>
        <span style={{ fontFamily:"'Space Mono',monospace", fontSize:10, color:color, fontWeight:700, minWidth:34, textAlign:"right" }}>{p}%DV</span>
      </div>
    );
  }

  function Row({ label, value, unit, dv, bold, indent, thick }) {
    return (
      <div style={{
        display:"flex", alignItems:"flex-start", justifyContent:"space-between",
        padding: thick ? "8px 0" : "5px 0",
        borderTop: thick ? "8px solid #1a1a1a" : "1px solid #d0d0d0",
        paddingLeft: indent ? 16 : 0,
      }}>
        <div style={{ flex:1 }}>
          <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize: bold ? 15 : 14, fontWeight: bold ? 700 : 400, color:"#1a1a1a" }}>
            {label}
            {value !== null && value !== undefined &&
              <span style={{ fontWeight:400, fontSize:13, color:"#444", marginLeft:4 }}>{value}{unit}</span>
            }
          </div>
          {dv !== null && dv !== undefined && <DVBar pct={dv} />}
        </div>
        {dv !== null && dv !== undefined &&
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:13, fontWeight:700, color:"#1a1a1a", marginLeft:8, whiteSpace:"nowrap" }}>{dv}%</div>
        }
      </div>
    );
  }

  const f = facts;
  function v(field, key) {
    if (!f[field] || typeof f[field] !== "object") return null;
    return num(f[field][key]);
  }

  return (
    <div style={{
      background:"#fff", border:"3px solid #1a1a1a",
      borderRadius:4, padding:"0.75rem 1rem",
      fontFamily:"'DM Sans',sans-serif", maxWidth:380,
    }}>
      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:36, letterSpacing:1, lineHeight:1, color:"#1a1a1a", borderBottom:"4px solid #1a1a1a", paddingBottom:4, marginBottom:6 }}>
        Nutrition Facts
      </div>
      <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:12, color:"#333", marginBottom:4 }}>
        Serving size <strong>{str(f.servingSize) || "100g"}</strong>
      </div>
      <div style={{ borderTop:"8px solid #1a1a1a", paddingTop:6, marginTop:2 }}>
        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:11, color:"#555", fontWeight:700 }}>Calories</div>
        <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:52, lineHeight:1, color:"#1a1a1a", borderBottom:"4px solid #1a1a1a", paddingBottom:4, marginBottom:4 }}>
          {num(f.calories) !== null ? f.calories : "—"}
        </div>
        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:9, color:"#555", textAlign:"right", borderBottom:"1px solid #1a1a1a", paddingBottom:4, marginBottom:2 }}>
          % Daily Value*
        </div>
      </div>

      <Row label="Total Fat"           value={v("totalFat","amount")}        unit={v("totalFat","unit")||"g"}        dv={v("totalFat","dailyValue")}        bold />
      <Row label="Saturated Fat"       value={v("saturatedFat","amount")}    unit={v("saturatedFat","unit")||"g"}    dv={v("saturatedFat","dailyValue")}    indent />
      <Row label="Trans Fat"           value={v("transFat","amount")}        unit={v("transFat","unit")||"g"}        dv={null}                               indent />
      <Row label="Cholesterol"         value={v("cholesterol","amount")}     unit={v("cholesterol","unit")||"mg"}    dv={v("cholesterol","dailyValue")}      bold />
      <Row label="Sodium"              value={v("sodium","amount")}          unit={v("sodium","unit")||"mg"}         dv={v("sodium","dailyValue")}           bold />
      <Row label="Total Carbohydrate"  value={v("totalCarbohydrate","amount")}unit={v("totalCarbohydrate","unit")||"g"} dv={v("totalCarbohydrate","dailyValue")} bold thick />
      <Row label="Dietary Fiber"       value={v("dietaryFiber","amount")}    unit={v("dietaryFiber","unit")||"g"}    dv={v("dietaryFiber","dailyValue")}    indent />
      <Row label="Total Sugars"        value={v("totalSugars","amount")}     unit={v("totalSugars","unit")||"g"}     dv={null}                               indent />
      <Row label="Includes Added Sugars" value={v("addedSugars","amount")}  unit={v("addedSugars","unit")||"g"}     dv={v("addedSugars","dailyValue")}     indent />
      <Row label="Protein"             value={v("protein","amount")}         unit={v("protein","unit")||"g"}         dv={null}                               bold thick />

      <div style={{ borderTop:"8px solid #1a1a1a", paddingTop:4 }} />
      <Row label="Vitamin D"  value={v("vitaminD","amount")}  unit={v("vitaminD","unit")||"mcg"} dv={v("vitaminD","dailyValue")} />
      <Row label="Calcium"    value={v("calcium","amount")}   unit={v("calcium","unit")||"mg"}   dv={v("calcium","dailyValue")} />
      <Row label="Iron"       value={v("iron","amount")}      unit={v("iron","unit")||"mg"}      dv={v("iron","dailyValue")} />
      <Row label="Potassium"  value={v("potassium","amount")} unit={v("potassium","unit")||"mg"} dv={v("potassium","dailyValue")} />

      <div style={{ borderTop:"4px solid #1a1a1a", marginTop:6, paddingTop:6, fontSize:10, color:"#555", lineHeight:1.5 }}>
        * The % Daily Value tells you how much a nutrient in a serving contributes to a daily diet. 2,000 calories a day is used for general nutrition advice.
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   SHARED UI COMPONENTS
════════════════════════════════════════════ */
function Tag({ children, color }) {
  return (
    <span style={{
      display:"inline-flex", alignItems:"center", gap:6,
      padding:"4px 14px", borderRadius:100,
      background:color+"15", border:"1.5px solid "+color+"55",
      color, fontSize:11, fontWeight:700,
      fontFamily:"'Space Mono',monospace", letterSpacing:1, textTransform:"uppercase",
    }}>{children}</span>
  );
}

function Card({ children, accent, style }) {
  return (
    <div style={{
      background:"#fff",
      border:"1.5px solid "+(accent||"#e0e0e0"),
      borderRadius:16, padding:"1.5rem",
      boxShadow:"0 2px 16px "+(accent||"#0001")+"18",
      ...(style||{}),
    }}>{children}</div>
  );
}

function Section({ label, color, children }) {
  return (
    <div style={{ marginBottom:"0.5rem" }}>
      <div style={{
        display:"flex", alignItems:"center", gap:10, marginBottom:"0.9rem",
        fontFamily:"'Space Mono',monospace", fontSize:10,
        letterSpacing:3, textTransform:"uppercase", color:color||C.teal,
      }}>
        {label}
        <div style={{ flex:1, height:1.5, borderRadius:2, background:(color||C.teal)+"33" }} />
      </div>
      {children}
    </div>
  );
}

function RiskPill({ risk }) {
  const cfg = {
    low:    { bg:"#e8f5e9", border:"#66bb6a", color:"#2e7d32", label:"LOW" },
    medium: { bg:"#fff8e1", border:"#ffca28", color:"#f57f17", label:"MED" },
    high:   { bg:"#ffebee", border:"#ef5350", color:"#c62828", label:"HIGH" },
  };
  const r = cfg[str(risk).toLowerCase()] || cfg.low;
  return (
    <span style={{
      display:"inline-flex", alignItems:"center", gap:5,
      padding:"3px 10px", borderRadius:100,
      background:r.bg, border:"1px solid "+r.border,
      color:r.color, fontSize:11, fontWeight:700,
      fontFamily:"'Space Mono',monospace",
    }}>
      <span style={{ width:6,height:6,borderRadius:"50%",background:r.border,display:"inline-block" }} />
      {r.label}
    </span>
  );
}

function Chip({ label, color, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick}
      onMouseEnter={function(){setHov(true);}} onMouseLeave={function(){setHov(false);}}
      style={{
        padding:"7px 16px", borderRadius:100, cursor:"pointer",
        border:"1.5px solid "+(hov?color:"#d0d0d0"),
        background:hov?color+"12":"#f8f8f8",
        color:hov?color:"#555",
        fontFamily:"'DM Sans',sans-serif", fontSize:13, fontWeight:500,
        transition:"all 0.18s", whiteSpace:"nowrap",
      }}>{label}</button>
  );
}

function Spinner({ color }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", padding:"3rem 0", gap:"1.2rem" }}>
      <div style={{
        width:52, height:52, borderRadius:"50%",
        border:"3px solid #e0e0e0",
        borderTop:"3px solid "+(color||C.teal),
        animation:"cs-spin 0.8s linear infinite",
      }} />
      <p style={{ fontFamily:"'Space Mono',monospace", fontSize:11, letterSpacing:3, color:"#999", animation:"cs-pulse 1.4s ease infinite" }}>
        ANALYSING...
      </p>
    </div>
  );
}

function ErrorBox({ msg }) {
  if (!msg) return null;
  return (
    <div style={{
      background:"#ffebee", border:"1.5px solid #ef9a9a",
      borderRadius:12, padding:"1rem 1.5rem",
      color:"#c62828", fontSize:14, lineHeight:1.6,
      fontFamily:"'DM Sans',sans-serif",
    }}>⚠️ {msg}</div>
  );
}

/* ════════════════════════════════════════════
   FOOD RESULTS
════════════════════════════════════════════ */
function FoodResults({ data }) {
  const statusCfg = {
    healthy:   { label:"✅ HEALTHY",   color:C.green  },
    moderate:  { label:"⚠️ MODERATE",  color:C.yellow },
    unhealthy: { label:"❌ UNHEALTHY", color:C.red    },
  };
  const status  = str(data.healthStatus).toLowerCase();
  const sc      = statusCfg[status] || statusCfg.moderate;
  const ings    = arr(data.ingredients);
  const comps   = arr(data.compounds);
  const advs    = arr(data.advantages);
  const disadvs = arr(data.disadvantages);
  const nutrH   = arr(data.nutritionHighlights);
  const isHealthy  = bool(data.isHealthy) || status === "healthy";
  const showBad    = !isHealthy && disadvs.length > 0;
  const safeScore  = num(data.safetyScore) || (status === "healthy" ? 8 : status === "moderate" ? 5 : 2);

  return (
    <div style={{ animation:"cs-up 0.4s ease both" }}>

      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"1rem", marginBottom:"1.5rem" }}>
        <h2 style={{
          margin:0, fontFamily:"'Bebas Neue',sans-serif",
          fontSize:"clamp(28px,5vw,46px)", letterSpacing:3, color:"#1a1a1a",
        }}>{str(data.foodName)||"Unknown Food"}</h2>
        <Tag color={sc.color}>{sc.label}</Tag>
      </div>

      {/* ── SAFETY SCALE ── */}
      <SafetyScale score={safeScore} />

      {/* Overview */}
      <Card accent={C.teal} style={{ marginBottom:"1rem" }}>
        <Section label="Overview" color={C.teal}>
          <p style={{ color:"#444", lineHeight:1.8, fontSize:15, margin:0 }}>{str(data.overview)}</p>
        </Section>
      </Card>

      {/* Ingredient table */}
      <Card accent={C.blue} style={{ marginBottom:"1rem", overflowX:"auto" }}>
        <Section label="🧪 Chemical Composition & Ingredients" color={C.blue}>
          {ings.length === 0
            ? <p style={{ color:"#999", fontSize:14 }}>No ingredient data.</p>
            : (
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13, minWidth:580 }}>
              <thead>
                <tr style={{ background:"#f0f4ff" }}>
                  {["Ingredient","Formula","Function","Risk","Health Note"].map(function(h){
                    return (
                      <th key={h} style={{
                        textAlign:"left", padding:"10px 14px",
                        fontFamily:"'Space Mono',monospace", fontSize:9,
                        letterSpacing:2, color:"#666", textTransform:"uppercase",
                        borderBottom:"2px solid #d0d9f0",
                      }}>{h}</th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {ings.map(function(ing, i){
                  return (
                    <tr key={i}
                      style={{ borderBottom:"1px solid #f0f0f0", transition:"background 0.15s" }}
                      onMouseEnter={function(e){e.currentTarget.style.background="#f0f7ff";}}
                      onMouseLeave={function(e){e.currentTarget.style.background="transparent";}}>
                      <td style={{ padding:"12px 14px" }}>
                        <div style={{ color:"#1a1a1a", fontWeight:700, fontSize:14, marginBottom:2 }}>{str(ing.name)}</div>
                        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:10, color:C.teal }}>{str(ing.chemicalName)}</div>
                      </td>
                      <td style={{ padding:"12px 14px", fontFamily:"'Space Mono',monospace", fontSize:12, color:C.blue }}>{str(ing.formula)}</td>
                      <td style={{ padding:"12px 14px", color:"#555", fontSize:13 }}>{str(ing.function)}</td>
                      <td style={{ padding:"12px 14px" }}><RiskPill risk={str(ing.risk)} /></td>
                      <td style={{ padding:"12px 14px", color:"#666", fontSize:12 }}>{str(ing.hazard)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Section>
      </Card>

      {/* Compounds + Nutrition Highlights */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem", marginBottom:"1rem" }}>
        <Card accent={C.purple}>
          <Section label="🔬 Key Compounds" color={C.purple}>
            {comps.length === 0
              ? <p style={{ color:"#999", fontSize:13 }}>No compound data.</p>
              : comps.map(function(c,i){
                return (
                  <div key={i} style={{ display:"flex", gap:10, padding:"10px 0", borderBottom:"1px solid #f0f0f0", alignItems:"flex-start" }}>
                    <span style={{ fontSize:20 }}>⚗️</span>
                    <div>
                      <div style={{ color:"#1a1a1a", fontWeight:700, fontSize:14 }}>{str(c.name)}</div>
                      <div style={{ color:"#555", fontSize:13, lineHeight:1.5 }}>{str(c.role)}</div>
                      <div style={{ color:C.purple, fontFamily:"'Space Mono',monospace", fontSize:10, marginTop:3 }}>{str(c.amount)}</div>
                    </div>
                  </div>
                );
              })}
          </Section>
        </Card>

        <Card accent={C.yellow}>
          <Section label="📊 Nutrition Highlights" color={C.yellow}>
            {nutrH.length === 0
              ? <p style={{ color:"#999", fontSize:13 }}>No highlight data.</p>
              : nutrH.map(function(h,i){
                return (
                  <div key={i} style={{ display:"flex", gap:10, padding:"9px 0", borderBottom:"1px solid #f0f0f0", color:"#444", fontSize:14, lineHeight:1.6 }}>
                    <span>📈</span><span>{str(h)}</span>
                  </div>
                );
              })}
          </Section>
        </Card>
      </div>

      {/* Advantages */}
      <Card accent={C.green} style={{ marginBottom:"1rem" }}>
        <Section label="✅ Advantages" color={C.green}>
          {advs.length === 0
            ? <p style={{ color:"#999", fontSize:13 }}>No advantage data.</p>
            : advs.map(function(a,i){
              return (
                <div key={i} style={{ display:"flex", gap:12, padding:"10px 0", borderBottom:"1px solid #f0f0f0", alignItems:"flex-start" }}>
                  <span style={{ fontSize:18, flexShrink:0 }}>✅</span>
                  <span style={{ color:"#333", fontSize:14, lineHeight:1.7 }}>{str(a)}</span>
                </div>
              );
            })}
        </Section>
      </Card>

      {/* ── NUTRITION FACTS ── shown below advantages */}
      <Card accent={C.indigo} style={{ marginBottom:"1rem" }}>
        <Section label="🥗 Nutritional Facts" color={C.indigo}>
          <NutritionFacts facts={data.nutritionFacts} />
        </Section>
      </Card>

      {/* Disadvantages — only unhealthy/moderate */}
      {showBad && (
        <Card accent={C.red}>
          <Section label="⚠️ Health Risks" color={C.red}>
            {disadvs.map(function(d,i){
              return (
                <div key={i} style={{ display:"flex", gap:12, padding:"10px 0", borderBottom:"1px solid #f0f0f0", alignItems:"flex-start" }}>
                  <span style={{ fontSize:18, flexShrink:0 }}>❌</span>
                  <span style={{ color:"#333", fontSize:14, lineHeight:1.7 }}>{str(d)}</span>
                </div>
              );
            })}
          </Section>
        </Card>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════
   HEALTH RESULTS
════════════════════════════════════════════ */
function HealthResults({ data }) {
  const sevCfg = {
    mild:     { color:C.green,  label:"MILD" },
    moderate: { color:C.yellow, label:"MODERATE" },
    serious:  { color:C.red,    label:"SERIOUS" },
  };
  const sev = str(data.severity).toLowerCase();
  const sc  = sevCfg[sev] || sevCfg.moderate;
  const eat  = arr(data.eatFoods);
  const avd  = arr(data.avoidFoods);
  const tips = arr(data.lifestyleTips);
  const nuts = arr(data.keyNutrients);

  return (
    <div style={{ animation:"cs-up 0.4s ease both" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"1rem", marginBottom:"1.5rem" }}>
        <h2 style={{
          margin:0, fontFamily:"'Bebas Neue',sans-serif",
          fontSize:"clamp(26px,5vw,44px)", letterSpacing:3, color:"#1a1a1a",
        }}>{str(data.condition)||"Unknown Condition"}</h2>
        <Tag color={sc.color}>SEVERITY: {sc.label}</Tag>
      </div>

      <Card accent={C.orange} style={{ marginBottom:"1rem" }}>
        <Section label="About This Condition" color={C.orange}>
          <p style={{ color:"#444", lineHeight:1.8, fontSize:15, margin:0 }}>{str(data.overview)}</p>
        </Section>
      </Card>

      <Card accent={C.green} style={{ marginBottom:"1rem" }}>
        <Section label="✅ Foods to Eat" color={C.green}>
          {eat.length === 0
            ? <p style={{ color:"#999", fontSize:13 }}>No data.</p>
            : (
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))", gap:10 }}>
              {eat.map(function(f,i){
                return (
                  <div key={i} style={{
                    background:"linear-gradient(135deg,#e8f5e9,#f1f8e9)",
                    border:"1.5px solid #a5d6a7", borderRadius:14,
                    padding:"1.1rem", textAlign:"center", transition:"all 0.2s",
                  }}
                    onMouseEnter={function(e){e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 8px 20px #43a04722";}}
                    onMouseLeave={function(e){e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";}}>
                    <div style={{ fontSize:32, marginBottom:7 }}>{str(f.emoji)||"🥗"}</div>
                    <div style={{ color:"#1b5e20", fontWeight:700, fontSize:14, marginBottom:4 }}>{str(f.name)}</div>
                    <div style={{ color:C.teal, fontFamily:"'Space Mono',monospace", fontSize:9, marginBottom:5, letterSpacing:1 }}>{str(f.nutrient)}</div>
                    <div style={{ color:"#555", fontSize:12, lineHeight:1.5 }}>{str(f.reason)}</div>
                  </div>
                );
              })}
            </div>
          )}
        </Section>
      </Card>

      <Card accent={C.red} style={{ marginBottom:"1rem" }}>
        <Section label="❌ Foods to Avoid" color={C.red}>
          {avd.length === 0
            ? <p style={{ color:"#999", fontSize:13 }}>No data.</p>
            : (
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:10 }}>
              {avd.map(function(f,i){
                return (
                  <div key={i} style={{
                    background:"#fff8f8", border:"1.5px solid #ef9a9a",
                    borderRadius:14, padding:"1rem",
                    display:"flex", gap:10, alignItems:"flex-start",
                  }}>
                    <span style={{ fontSize:26, flexShrink:0 }}>{str(f.emoji)||"🚫"}</span>
                    <div>
                      <div style={{ color:C.red, fontWeight:700, fontSize:14, marginBottom:3 }}>{str(f.name)}</div>
                      <div style={{ color:"#666", fontSize:12, lineHeight:1.5 }}>{str(f.reason)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Section>
      </Card>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem", marginBottom:"1rem" }}>
        <Card accent={C.orange}>
          <Section label="💡 Lifestyle Tips" color={C.orange}>
            {tips.length === 0
              ? <p style={{ color:"#999", fontSize:13 }}>No tips.</p>
              : tips.map(function(tip,i){
                return (
                  <div key={i} style={{ display:"flex", gap:10, padding:"9px 0", borderBottom:"1px solid #f0f0f0", alignItems:"flex-start" }}>
                    <div style={{
                      background:"linear-gradient(135deg,"+C.orange+","+C.yellow+")",
                      color:"#fff", fontFamily:"'Space Mono',monospace", fontSize:11, fontWeight:700,
                      minWidth:26, height:26, borderRadius:8,
                      display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0,
                    }}>{i+1}</div>
                    <span style={{ color:"#333", fontSize:13, lineHeight:1.6 }}>{str(tip)}</span>
                  </div>
                );
              })}
          </Section>
        </Card>

        <Card accent={C.yellow}>
          <Section label="🔑 Key Nutrients" color={C.yellow}>
            {nuts.length === 0
              ? <p style={{ color:"#999", fontSize:13 }}>No data.</p>
              : nuts.map(function(n,i){
                return (
                  <div key={i} style={{
                    background:"#fffde7", border:"1px solid #ffe082",
                    borderRadius:10, padding:"0.9rem", marginBottom:8,
                  }}>
                    <div style={{ color:"#1a1a1a", fontWeight:700, fontSize:14, marginBottom:3 }}>{str(n.nutrient)}</div>
                    <div style={{ color:"#555", fontSize:12, marginBottom:5 }}>{str(n.role)}</div>
                    <div style={{ color:C.orange, fontFamily:"'Space Mono',monospace", fontSize:10 }}>→ {str(n.sources)}</div>
                  </div>
                );
              })}
          </Section>
        </Card>
      </div>

      <div style={{
        background:"#fff3e0", border:"1.5px solid #ffcc80",
        borderRadius:14, padding:"1.1rem 1.5rem",
        fontSize:13, color:"#e65100", lineHeight:1.7,
      }}>
        <strong>⚕️ Medical Note: </strong>{str(data.warningSign)}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   SEARCH BOX
════════════════════════════════════════════ */
function SearchBox({ value, onChange, onSearch, placeholder, btnLabel, btnColor, loading }) {
  return (
    <div style={{ position:"relative", marginBottom:"1.2rem" }}>
      <input
        value={value}
        onChange={function(e){ onChange(e.target.value); }}
        onKeyDown={function(e){ if(e.key==="Enter"&&!loading) onSearch(); }}
        placeholder={placeholder}
        style={{
          width:"100%", background:"#fff",
          border:"1.5px solid #d0d0d0", borderRadius:14,
          padding:"18px 160px 18px 22px",
          fontFamily:"'DM Sans',sans-serif",
          fontSize:16, color:"#1a1a1a", outline:"none",
          transition:"border-color 0.2s, box-shadow 0.2s", boxSizing:"border-box",
        }}
        onFocus={function(e){e.target.style.borderColor=btnColor;e.target.style.boxShadow="0 0 0 3px "+btnColor+"22";}}
        onBlur={function(e){e.target.style.borderColor="#d0d0d0";e.target.style.boxShadow="none";}}
      />
      <button
        onClick={function(){ if(!loading) onSearch(); }}
        disabled={loading}
        style={{
          position:"absolute", right:8, top:"50%", transform:"translateY(-50%)",
          background:loading?"#ccc":"linear-gradient(135deg,"+btnColor+","+btnColor+"cc)",
          color:"#fff", border:"none", borderRadius:10,
          padding:"11px 22px",
          fontFamily:"'DM Sans',sans-serif", fontWeight:700, fontSize:14,
          cursor:loading?"not-allowed":"pointer", transition:"all 0.2s",
          boxShadow:loading?"none":"0 4px 12px "+btnColor+"44",
        }}>
        {loading ? "..." : btnLabel}
      </button>
    </div>
  );
}

/* ════════════════════════════════════════════
   MAIN APP
════════════════════════════════════════════ */
export default function ChemScan() {
  const [tab, setTab]                       = useState("scan");
  const [foodInput, setFoodInput]           = useState("");
  const [healthInput, setHealthInput]       = useState("");
  const [scanLoading, setScanLoading]       = useState(false);
  const [healthLoading, setHealthLoading]   = useState(false);
  const [foodData, setFoodData]             = useState(null);
  const [healthData, setHealthData]         = useState(null);
  const [foodError, setFoodError]           = useState("");
  const [healthError, setHealthError]       = useState("");

  async function runScan(nameOverride) {
    const food = str(nameOverride || foodInput).trim();
    if (!food) return;
    setFoodInput(food);
    setScanLoading(true); setFoodData(null); setFoodError("");
    try {
      const p = await callClaude(foodPrompt(food));
      p.ingredients         = arr(p.ingredients);
      p.compounds           = arr(p.compounds);
      p.advantages          = arr(p.advantages);
      p.disadvantages       = arr(p.disadvantages);
      p.nutritionHighlights = arr(p.nutritionHighlights);
      if (!p.nutritionFacts || typeof p.nutritionFacts !== "object") p.nutritionFacts = {};
      if (bool(p.isHealthy) || str(p.healthStatus).toLowerCase() === "healthy") p.disadvantages = [];
      setFoodData(p);
    } catch(e) {
      setFoodError(e.message || "Something went wrong. Please try again.");
    }
    setScanLoading(false);
  }

  async function runHealth(condOverride) {
    const cond = str(condOverride || healthInput).trim();
    if (!cond) return;
    setHealthInput(cond);
    setHealthLoading(true); setHealthData(null); setHealthError("");
    try {
      const p = await callClaude(healthPrompt(cond));
      p.eatFoods      = arr(p.eatFoods);
      p.avoidFoods    = arr(p.avoidFoods);
      p.lifestyleTips = arr(p.lifestyleTips);
      p.keyNutrients  = arr(p.keyNutrients);
      setHealthData(p);
    } catch(e) {
      setHealthError(e.message || "Something went wrong. Please try again.");
    }
    setHealthLoading(false);
  }

  return (
    <div style={{ minHeight:"100vh", background:"#f5f7fa", color:"#1a1a1a", fontFamily:"'DM Sans',sans-serif", overflowX:"hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Mono:wght@400;700&family=DM+Sans:opsz,wght@9..40,300;9..40,500;9..40,700&display=swap');
        @keyframes cs-spin  { to { transform:rotate(360deg); } }
        @keyframes cs-pulse { 0%,100%{opacity:1} 50%{opacity:0.35} }
        @keyframes cs-up    { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes cs-bar   { 0%{background-position:0% 50%} 100%{background-position:200% 50%} }
        * { box-sizing:border-box; }
        ::placeholder { color:#aaa; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-track { background:#f5f7fa; }
        ::-webkit-scrollbar-thumb { background:#d0d0d0; border-radius:3px; }
        @media(max-width:680px){ .cs-grid2{ grid-template-columns:1fr !important; } }
      `}</style>

      {/* Rainbow top bar */}
      <div style={{
        height:4,
        background:"linear-gradient(90deg,#ff4fa3,#ff6b35,#ffd166,#43a047,#00acc1,#1e88e5,#8e24aa,#ff4fa3)",
        backgroundSize:"300% 100%", animation:"cs-bar 5s linear infinite",
      }} />

      {/* Header */}
      <header style={{
        position:"sticky", top:0, zIndex:100,
        background:"rgba(255,255,255,0.96)", backdropFilter:"blur(16px)",
        borderBottom:"1.5px solid #e8e8e8",
        padding:"0 2rem", display:"flex", alignItems:"center", justifyContent:"space-between", height:64,
        boxShadow:"0 2px 12px rgba(0,0,0,0.06)",
      }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{
            width:40, height:40, borderRadius:11,
            background:"linear-gradient(135deg,#00acc1,#1e88e5)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontFamily:"'Bebas Neue',sans-serif", fontSize:18, color:"#fff",
            boxShadow:"0 4px 12px #00acc155",
          }}>CS</div>
          <div>
            <div style={{
              fontFamily:"'Bebas Neue',sans-serif", fontSize:26, letterSpacing:3,
              background:"linear-gradient(90deg,#00acc1,#1e88e5)",
              WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", lineHeight:1,
            }}>ChemScan</div>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:9, letterSpacing:2, color:"#aaa", textTransform:"uppercase" }}>Food Intelligence</div>
          </div>
        </div>
        <nav style={{ display:"flex", gap:6 }}>
          {[{id:"scan",label:"🧪 Food Scanner"},{id:"health",label:"🩺 Health Advisor"}].map(function(n){
            const active = tab===n.id;
            return (
              <button key={n.id} onClick={function(){setTab(n.id);}} style={{
                padding:"8px 18px", borderRadius:8,
                border:"1.5px solid "+(active?C.teal:"transparent"),
                background:active?C.teal+"12":"transparent",
                color:active?C.teal:"#666",
                fontFamily:"'DM Sans',sans-serif", fontSize:14, fontWeight:600,
                cursor:"pointer", transition:"all 0.2s",
              }}>{n.label}</button>
            );
          })}
        </nav>
      </header>

      <main style={{ maxWidth:1100, margin:"0 auto", padding:"2.5rem 2rem" }}>

        {/* Hero */}
        <div style={{ textAlign:"center", paddingBottom:"2.5rem", animation:"cs-up 0.5s ease both" }}>
          <div style={{
            display:"inline-block", padding:"6px 18px", borderRadius:100,
            border:"1.5px solid "+C.teal+"66", background:C.teal+"10",
            color:C.teal, fontFamily:"'Space Mono',monospace", fontSize:10,
            letterSpacing:3, marginBottom:"1.2rem", textTransform:"uppercase",
          }}>🔬 AI-Powered Chemical Analysis</div>
          <h1 style={{
            fontFamily:"'Bebas Neue',sans-serif",
            fontSize:"clamp(52px,9vw,96px)", lineHeight:0.92,
            letterSpacing:5, marginBottom:"1rem",
            background:"linear-gradient(135deg,#1a1a1a 0%,#00acc1 45%,#e65100 75%,#c2185b 100%)",
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
          }}>KNOW WHAT<br/>YOU EAT</h1>
          <p style={{ fontSize:17, color:"#666", maxWidth:500, margin:"0 auto", lineHeight:1.8 }}>
            Decode the chemistry behind every food. Understand compounds, health hazards, safety ratings, and personalised nutrition — powered by AI.
          </p>
        </div>

        {/* Tab switcher */}
        <div style={{
          display:"flex", background:"#fff", border:"1.5px solid #e0e0e0",
          borderRadius:14, padding:5, maxWidth:520, margin:"0 auto 2.5rem",
          boxShadow:"0 2px 8px rgba(0,0,0,0.05)", animation:"cs-up 0.5s 0.1s ease both",
        }}>
          {[
            {id:"scan",   label:"🧪 Food Scanner",  grad:"linear-gradient(135deg,#00acc1,#1e88e5)"},
            {id:"health", label:"🩺 Health Advisor", grad:"linear-gradient(135deg,#e65100,#f9a825)"},
          ].map(function(t){
            return (
              <button key={t.id} onClick={function(){setTab(t.id);}} style={{
                flex:1, padding:"12px 18px", borderRadius:10, border:"none",
                background:tab===t.id?t.grad:"transparent",
                color:tab===t.id?"#fff":"#888",
                fontFamily:"'DM Sans',sans-serif", fontSize:14, fontWeight:700,
                cursor:"pointer", transition:"all 0.22s",
                boxShadow:tab===t.id?"0 4px 16px rgba(0,0,0,0.15)":"none",
              }}>{t.label}</button>
            );
          })}
        </div>

        {/* ── FOOD SCANNER ── */}
        {tab==="scan" && (
          <div style={{ animation:"cs-up 0.35s ease both" }}>
            <SearchBox
              value={foodInput} onChange={setFoodInput}
              onSearch={function(){runScan();}}
              placeholder="Enter any food (e.g. Apple, Oreo, Avocado, Coca-Cola…)"
              btnLabel="🔬 Scan" btnColor={C.teal} loading={scanLoading}
            />
            <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:"2rem" }}>
              {FOOD_CHIPS.map(function(c,i){
                return <Chip key={i} label={c.label} color={COLOR_LIST[i%COLOR_LIST.length]} onClick={function(){runScan(c.value);}} />;
              })}
            </div>
            {scanLoading && <Spinner color={C.teal} />}
            <ErrorBox msg={foodError} />
            {foodData && <FoodResults data={foodData} />}
          </div>
        )}

        {/* ── HEALTH ADVISOR ── */}
        {tab==="health" && (
          <div style={{ animation:"cs-up 0.35s ease both" }}>
            <div style={{
              background:"linear-gradient(135deg,#fff3e0,#fff8e1)",
              border:"1.5px solid #ffcc80", borderRadius:18, padding:"2rem",
              textAlign:"center", marginBottom:"1.5rem",
            }}>
              <h2 style={{
                fontFamily:"'Bebas Neue',sans-serif", fontSize:38, letterSpacing:3, margin:"0 0 0.4rem",
                background:"linear-gradient(135deg,#e65100,#f9a825)",
                WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
              }}>Your Health, Your Diet</h2>
              <p style={{ color:"#666", fontSize:15, lineHeight:1.7, margin:0 }}>
                Enter any condition or disease and get personalised food recommendations — what to eat, what to avoid, and lifestyle tips.
              </p>
            </div>
            <SearchBox
              value={healthInput} onChange={setHealthInput}
              onSearch={function(){runHealth();}}
              placeholder="Enter condition (e.g. Diabetes, PCOS, Anemia, Hypertension…)"
              btnLabel="🩺 Analyze" btnColor={C.orange} loading={healthLoading}
            />
            <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:"2rem" }}>
              {HEALTH_CHIPS.map(function(c,i){
                return <Chip key={i} label={c.label} color={COLOR_LIST[i%COLOR_LIST.length]} onClick={function(){runHealth(c.value);}} />;
              })}
            </div>
            {healthLoading && <Spinner color={C.orange} />}
            <ErrorBox msg={healthError} />
            {healthData && <HealthResults data={healthData} />}
          </div>
        )}

        {/* Disclaimer */}
        <div style={{
          marginTop:"3rem", background:"#fffde7", border:"1.5px solid #fff176",
          borderRadius:12, padding:"1rem 1.5rem",
          fontFamily:"'Space Mono',monospace", fontSize:11, letterSpacing:0.5,
          color:"#827717", lineHeight:1.7,
        }}>
          ⚠️ DISCLAIMER — ChemScan is for educational purposes only. Always consult a licensed physician, dietitian, or healthcare professional before making changes to your diet or treatment plan.
        </div>
      </main>

      <footer style={{
        borderTop:"1.5px solid #e8e8e8", padding:"1.8rem 2rem", textAlign:"center",
        fontFamily:"'Space Mono',monospace", fontSize:11, letterSpacing:1, color:"#aaa",
        background:"#fff",
      }}>
        Built with{" "}
        <span style={{ background:"linear-gradient(90deg,#00acc1,#e65100)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", fontWeight:700 }}>
          ChemScan AI
        </span>
        {" "}· Food Intelligence Platform · Not a substitute for medical advice
      </footer>
    </div>
  );
}
