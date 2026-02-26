import { useState, useEffect, useRef } from "react";

const PLATFORMS = [
  { id: "Instagram", icon: "📸", label: "Instagram" },
  { id: "Google Ads", icon: "🔍", label: "Google" },
  { id: "YouTube", icon: "▶️", label: "YouTube" },
  { id: "TikTok", icon: "🎵", label: "TikTok" },
  { id: "Facebook", icon: "📘", label: "Facebook" },
  { id: "LinkedIn", icon: "💼", label: "LinkedIn" },
  { id: "Twitter/X", icon: "🐦", label: "X/Twitter" },
  { id: "Snapchat", icon: "👻", label: "Snapchat" },
];

const CONTENT_TYPES = [
  { id: "adcopy", label: "Ad Copy" },
  { id: "caption", label: "Caption" },
  { id: "slogan", label: "Slogan" },
  { id: "hashtags", label: "Hashtags" },
  { id: "script", label: "Video Script" },
  { id: "storyboard", label: "Storyboard" },
  { id: "cta", label: "CTA Variants" },
  { id: "image", label: "🖼 Ad Image" },
];

const TONES = ["Professional", "Playful 😄", "Urgent 🔥", "Inspirational ✨", "Luxury 💎", "Bold 💥", "Friendly 🤗", "Witty 😏"];
const AUDIENCES = ["", "Gen Z (18–25)", "Millennials (26–40)", "Working Professionals", "Parents & Families", "Entrepreneurs & SMBs", "Seniors (55+)", "Students", "Gamers"];
const REGIONS = ["", "Middle East & North Africa", "North America", "Europe", "South Asia", "East Asia", "Latin America", "Sub-Saharan Africa", "Gulf Region (KSA/UAE)"];
const LANGUAGES = ["English", "Arabic", "French", "Spanish", "German", "Portuguese", "Hindi", "Turkish", "Urdu", "Indonesian"];
const IMAGE_STYLES = ["Photorealistic", "Minimalist", "Vibrant/Colorful", "Luxury/Elegant", "Bold/Graphic", "Cinematic", "Flat Design", "3D Render"];

export default function AdGenius() {
  const [product, setProduct] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("");
  const [region, setRegion] = useState("");
  const [language, setLanguage] = useState("English");
  const [platform, setPlatform] = useState("Instagram");
  const [tone, setTone] = useState("Professional");
  const [selectedTypes, setSelectedTypes] = useState(["adcopy", "caption", "slogan", "hashtags"]);
  const [imageStyle, setImageStyle] = useState("Photorealistic");
  const [imageCount, setImageCount] = useState(2);
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [images, setImages] = useState([]);
  const [history, setHistory] = useState([]);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState("create");
  const [copiedBlock, setCopiedBlock] = useState(null);
  const progressRef = useRef(null);

  useEffect(() => {
    try {
      const h = JSON.parse(localStorage.getItem("adg_hist") || "[]");
      setHistory(h);
    } catch {}
  }, []);

  function showToast(msg, type = "info") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  }

  function toggleType(t) {
    setSelectedTypes(prev =>
      prev.includes(t) ? (prev.length > 1 ? prev.filter(x => x !== t) : prev) : [...prev, t]
    );
  }

  function startProgress() {
    setProgress(0);
    let p = 0;
    progressRef.current = setInterval(() => {
      p = Math.min(p + Math.random() * 7, 88);
      setProgress(p);
    }, 220);
  }

  function endProgress() {
    clearInterval(progressRef.current);
    setProgress(100);
    setTimeout(() => setProgress(0), 700);
  }

  // ─── CLAUDE AI TEXT GENERATION ───────────────────────────────────────────────
  async function generateText() {
    if (!product.trim()) {
      showToast("Please enter your product or service name", "error");
      return false;
    }
    setLoading(true);
    setResult(null);
    setImages([]);
    startProgress();

    const textTypes = selectedTypes.filter(t => t !== "image");
    const wantsImage = selectedTypes.includes("image");

    const systemPrompt = `You are AdGenius, a world-class AI advertising copywriter. Return ONLY a valid JSON object — no markdown, no explanation, no code fences. Be creative, punchy, and effective.`;

    const userPrompt = `Create advertising content:
PRODUCT: ${product}
OFFER/MESSAGE: ${message || "Highlight product value"}
AUDIENCE: ${audience || "General"}
REGION: ${region || "Global"}
PLATFORM: ${platform}
TONE: ${tone}
LANGUAGE: ${language}
GENERATE: ${textTypes.join(", ")}

Return JSON with these keys (only for requested types):
${textTypes.includes("adcopy") ? `"adcopy": {"headline": "...", "body": "2-3 sentence persuasive copy"}` : ""}
${textTypes.includes("caption") ? `"caption": "platform-native caption with relevant emojis"` : ""}
${textTypes.includes("slogan") ? `"slogan": "short memorable brand slogan"` : ""}
${textTypes.includes("hashtags") ? `"hashtags": ["#tag1","#tag2","#tag3","#tag4","#tag5","#tag6","#tag7","#tag8","#tag9","#tag10"]` : ""}
${textTypes.includes("script") ? `"script": {"hook": "first 3 seconds text", "problem": "relatable pain point", "solution": "how product solves it", "proof": "social proof line", "cta": "call to action", "duration": "30s"}` : ""}
${textTypes.includes("storyboard") ? `"storyboard": [{"scene": 1, "title": "Hook", "visual": "what to show", "text": "overlay text", "duration": "3s"}, {"scene": 2, "title": "Problem", "visual": "...", "text": "...", "duration": "5s"}, {"scene": 3, "title": "Solution", "visual": "...", "text": "...", "duration": "8s"}, {"scene": 4, "title": "CTA", "visual": "...", "text": "...", "duration": "4s"}]` : ""}
${textTypes.includes("cta") ? `"cta": ["CTA 1", "CTA 2", "CTA 3", "CTA 4", "CTA 5"]` : ""}
${wantsImage ? `"imagePrompt": "detailed english image generation prompt for a ${imageStyle.toLowerCase()} ${platform} ad for ${product}"` : ""}`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1800,
          system: systemPrompt,
          messages: [{ role: "user", content: userPrompt }],
        }),
      });
      const data = await res.json();
      const raw = data.content?.[0]?.text || "";
      let parsed = {};
      try {
        const clean = raw.replace(/```json|```/g, "").trim();
        parsed = JSON.parse(clean);
      } catch {
        const match = raw.match(/\{[\s\S]*\}/);
        if (match) parsed = JSON.parse(match[0]);
      }
      setResult(parsed);

      // Save history
      const entry = { product, platform, tone, types: selectedTypes, time: new Date().toLocaleTimeString(), result: parsed };
      const newHist = [entry, ...history].slice(0, 15);
      setHistory(newHist);
      localStorage.setItem("adg_hist", JSON.stringify(newHist));

      // Generate images if requested
      if (wantsImage) {
        const prompt = parsed.imagePrompt || `${imageStyle} professional advertisement for ${product}, ${message}, modern design, high quality marketing photo`;
        await generateImages(prompt);
      }
      endProgress();
      setLoading(false);
      showToast("Ad content generated!", "success");
      return true;
    } catch (err) {
      console.error(err);
      endProgress();
      setLoading(false);
      showToast("Generation failed. Check console.", "error");
      return false;
    }
  }

  // ─── POLLINATIONS FREE IMAGE API ─────────────────────────────────────────────
  async function generateImages(prompt) {
    setImageLoading(true);
    const seeds = Array.from({ length: imageCount }, (_, i) => Math.floor(Math.random() * 99999) + i * 1000);
    const urls = seeds.map(seed =>
      `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt + `, ${imageStyle} style, advertisement, marketing visual`)  }?width=1024&height=1024&seed=${seed}&nologo=true`
    );
    setImages(urls);
    setImageLoading(false);
  }

  async function regenImages() {
    if (!product.trim()) return;
    const prompt = result?.imagePrompt || `${imageStyle} professional advertisement for ${product}, ${message}, modern design, high quality marketing photo`;
    setImageLoading(true);
    await generateImages(prompt);
    showToast("New images generated!", "success");
  }

  function copyText(text, key) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedBlock(key);
      showToast("Copied to clipboard!", "success");
      setTimeout(() => setCopiedBlock(null), 2000);
    });
  }

  function downloadImage(url, i) {
    const a = document.createElement("a");
    a.href = url;
    a.download = `adgenius_${product.replace(/\s+/g, "_")}_${i + 1}.jpg`;
    a.target = "_blank";
    a.click();
  }

  function copyAll() {
    if (!result) return;
    let text = `=== AdGenius Generated Ad ===\nProduct: ${product}\nPlatform: ${platform}\nTone: ${tone}\n\n`;
    if (result.adcopy) text += `AD COPY\nHeadline: ${result.adcopy.headline}\nBody: ${result.adcopy.body}\n\n`;
    if (result.caption) text += `CAPTION\n${result.caption}\n\n`;
    if (result.slogan) text += `SLOGAN\n"${result.slogan}"\n\n`;
    if (result.hashtags) text += `HASHTAGS\n${result.hashtags.join(" ")}\n\n`;
    if (result.cta) text += `CTA VARIANTS\n${result.cta.map((c, i) => `${i + 1}. ${c}`).join("\n")}\n\n`;
    if (result.script) text += `VIDEO SCRIPT\nHook: ${result.script.hook}\nProblem: ${result.script.problem}\nSolution: ${result.script.solution}\nProof: ${result.script.proof}\nCTA: ${result.script.cta}\n\n`;
    copyText(text, "all");
  }

  // ─── STYLES ──────────────────────────────────────────────────────────────────
  const s = {
    app: { minHeight: "100vh", background: "#f5f3ee", fontFamily: "'DM Sans', sans-serif", color: "#0c0c0c" },
    nav: { position: "sticky", top: 0, zIndex: 999, background: "rgba(245,243,238,0.92)", backdropFilter: "blur(14px)", borderBottom: "1px solid rgba(0,0,0,0.08)", padding: "16px 40px", display: "flex", alignItems: "center", justifyContent: "space-between" },
    logo: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20, letterSpacing: "-0.5px", cursor: "pointer" },
    logoAccent: { color: "#e8430a" },
    navTabs: { display: "flex", gap: 4, background: "rgba(0,0,0,0.05)", borderRadius: 100, padding: 4 },
    navTab: (active) => ({ padding: "8px 20px", borderRadius: 100, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 13, fontFamily: "'DM Sans', sans-serif", background: active ? "#fff" : "transparent", color: active ? "#0c0c0c" : "#888", boxShadow: active ? "0 2px 8px rgba(0,0,0,.08)" : "none", transition: "all .2s" }),
    hero: { padding: "64px 40px 48px", maxWidth: 1200, margin: "0 auto" },
    badge: { display: "inline-flex", alignItems: "center", gap: 7, background: "#fff", border: "1px solid rgba(0,0,0,.08)", borderRadius: 100, padding: "5px 14px 5px 8px", fontSize: 12, fontWeight: 500, color: "#777", marginBottom: 16 },
    dot: { width: 8, height: 8, borderRadius: "50%", background: "#16a34a", animation: "blink 2s infinite" },
    h1: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "clamp(34px,5vw,58px)", lineHeight: 1.06, letterSpacing: "-2px", marginBottom: 14 },
    accent: { color: "#e8430a" },
    subtitle: { fontSize: 16, color: "#777", maxWidth: 520, lineHeight: 1.75, fontWeight: 300, marginBottom: 32 },
    heroGrid: { display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 60, alignItems: "center" },
    heroCard: { background: "#fff", borderRadius: 22, padding: 26, boxShadow: "0 28px 70px rgba(0,0,0,.1)", animation: "floatY 5s ease-in-out infinite" },
    statRow: { display: "flex", gap: 36, marginTop: 36, paddingTop: 28, borderTop: "1px solid rgba(0,0,0,.08)" },
    statNum: { fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, letterSpacing: "-1px" },
    statLabel: { fontSize: 11, color: "#999", marginTop: 2 },
    // Main content
    main: { maxWidth: 1200, margin: "0 auto", padding: "0 40px 80px" },
    card: { background: "#fff", borderRadius: 24, padding: 36, border: "1px solid rgba(0,0,0,.07)", boxShadow: "0 4px 20px rgba(0,0,0,.05)", marginBottom: 24 },
    grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36 },
    label: { fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "#0c0c0c", display: "block", marginBottom: 7 },
    input: { width: "100%", background: "#f5f3ee", border: "1.5px solid rgba(0,0,0,.09)", borderRadius: 11, padding: "11px 14px", fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#0c0c0c", outline: "none", transition: "border-color .2s" },
    textarea: { width: "100%", background: "#f5f3ee", border: "1.5px solid rgba(0,0,0,.09)", borderRadius: 11, padding: "11px 14px", fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#0c0c0c", outline: "none", resize: "vertical", minHeight: 80, transition: "border-color .2s" },
    select: { width: "100%", background: "#f5f3ee", border: "1.5px solid rgba(0,0,0,.09)", borderRadius: 11, padding: "11px 14px", fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#0c0c0c", outline: "none", appearance: "none" },
    secLabel: { fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: "#e8430a", marginBottom: 8 },
    secTitle: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "clamp(24px,3vw,36px)", letterSpacing: "-1px", marginBottom: 32, lineHeight: 1.1 },
    // Buttons
    genBtn: (loading) => ({ width: "100%", marginTop: 8, background: loading ? "#555" : "#0c0c0c", color: "#fff", border: "none", borderRadius: 13, padding: "16px", fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 16, cursor: loading ? "not-allowed" : "pointer", transition: "all .25s", letterSpacing: ".3px" }),
    platBtn: (active) => ({ border: `1.5px solid ${active ? "#e8430a" : "rgba(0,0,0,.09)"}`, borderRadius: 11, padding: "9px 5px", textAlign: "center", cursor: "pointer", fontSize: 11, fontWeight: 600, background: active ? "#e8430a" : "#f5f3ee", color: active ? "#fff" : "#777", transition: "all .2s", userSelect: "none" }),
    typeBtn: (active) => ({ border: `1.5px solid ${active ? "#1a4fff" : "rgba(0,0,0,.09)"}`, borderRadius: 100, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", background: active ? "#1a4fff" : "#f5f3ee", color: active ? "#fff" : "#777", transition: "all .2s", userSelect: "none" }),
    toneBtn: (active) => ({ border: `1.5px solid ${active ? "#0c0c0c" : "rgba(0,0,0,.09)"}`, borderRadius: 100, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer", background: active ? "#0c0c0c" : "#f5f3ee", color: active ? "#fff" : "#777", transition: "all .2s", userSelect: "none" }),
    actBtn: { border: "1.5px solid rgba(0,0,0,.09)", borderRadius: 100, padding: "7px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer", background: "#fff", color: "#0c0c0c", transition: "all .2s", fontFamily: "'DM Sans', sans-serif" },
    copyBtn: { border: "1.5px solid #0c0c0c", borderRadius: 100, padding: "7px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer", background: "#0c0c0c", color: "#fff", transition: "all .2s", fontFamily: "'DM Sans', sans-serif" },
    // Output blocks
    outBlock: { background: "#f5f3ee", borderRadius: 14, padding: 18, border: "1px solid rgba(0,0,0,.07)", marginBottom: 14 },
    outBlockTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 },
    outLbl: { fontSize: 10, fontWeight: 700, letterSpacing: 1.8, textTransform: "uppercase", color: "#999" },
    outHeadline: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 18, letterSpacing: "-.4px", lineHeight: 1.2, marginBottom: 8, color: "#0c0c0c" },
    outBody: { fontSize: 14, lineHeight: 1.75, color: "#333" },
    outSlogan: { fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 20, color: "#e8430a", textAlign: "center", padding: "8px 0" },
    hashTag: { fontSize: 13, color: "#1a4fff", fontWeight: 600, cursor: "pointer" },
    // Image area
    imgGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 },
    imgCard: { borderRadius: 16, overflow: "hidden", border: "1px solid rgba(0,0,0,.08)", background: "#f5f3ee", position: "relative" },
    imgOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,.6))", padding: "20px 14px 14px", display: "flex", gap: 8, justifyContent: "flex-end" },
    // Progress
    progWrap: { height: 3, background: "rgba(0,0,0,.07)", borderRadius: 99, overflow: "hidden", marginBottom: 16 },
    progFill: (p) => ({ height: "100%", width: `${p}%`, background: "linear-gradient(90deg, #e8430a, #1a4fff)", borderRadius: 99, transition: "width .3s ease" }),
    // Toast
    toast: (type) => ({ position: "fixed", bottom: 28, right: 28, zIndex: 9999, background: type === "success" ? "#16a34a" : type === "error" ? "#dc2626" : "#0c0c0c", color: "#fff", padding: "12px 20px", borderRadius: 12, fontSize: 13, fontWeight: 500, boxShadow: "0 8px 24px rgba(0,0,0,.2)", animation: "slideUp .3s ease" }),
    // storyboard
    sbGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 },
    sbFrame: { background: "#fff", border: "1.5px solid rgba(0,0,0,.08)", borderRadius: 12, padding: 14 },
    sbNum: { fontSize: 10, fontWeight: 700, letterSpacing: 1.5, color: "#e8430a", marginBottom: 4, textTransform: "uppercase" },
    sbTitle: { fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13, marginBottom: 6 },
    sbText: { fontSize: 12, color: "#555", lineHeight: 1.5 },
    // hist
    histItem: { background: "#f5f3ee", borderRadius: 12, padding: "12px 16px", border: "1px solid rgba(0,0,0,.07)", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, marginBottom: 8, transition: "border-color .2s" },
    histBadge: { fontSize: 10, fontWeight: 700, background: "#fff", border: "1px solid rgba(0,0,0,.09)", borderRadius: 7, padding: "2px 8px", color: "#777", flexShrink: 0 },
    placeholder: { minHeight: 280, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, color: "#bbb" },
  };

  const SmallCopyBtn = ({ text, id }) => (
    <button style={{ ...s.actBtn, fontSize: 11, padding: "4px 10px", background: copiedBlock === id ? "#16a34a" : "#fff", color: copiedBlock === id ? "#fff" : "#0c0c0c", border: `1.5px solid ${copiedBlock === id ? "#16a34a" : "rgba(0,0,0,.09)"}` }} onClick={() => copyText(text, id)}>
      {copiedBlock === id ? "✓ Copied" : "Copy"}
    </button>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:.4} }
        @keyframes floatY { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f5f3ee; }
        input:focus, textarea:focus, select:focus { border-color: #e8430a !important; box-shadow: 0 0 0 3px rgba(232,67,10,.08); }
        .gen-btn:hover { background: #e8430a !important; transform: translateY(-2px); box-shadow: 0 14px 40px rgba(232,67,10,.28) !important; }
        .act-btn-hov:hover { background: #0c0c0c !important; color: #fff !important; }
        .hist-item-hov:hover { border-color: #e8430a !important; }
        img { display: block; width: 100%; }
        .shimmer { background: linear-gradient(90deg, #f0ede8 25%, #e8e5e0 50%, #f0ede8 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
      `}</style>

      <div style={s.app}>
        {/* NAV */}
        <nav style={s.nav}>
          <div style={s.logo}>Ad<span style={s.logoAccent}>Genius</span> <span style={{ fontSize: 11, fontWeight: 400, color: "#999", fontFamily: "'DM Sans', sans-serif" }}>AI</span></div>
          <div style={s.navTabs}>
            {["create", "history", "about"].map(tab => (
              <button key={tab} style={s.navTab(activeTab === tab)} onClick={() => setActiveTab(tab)}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 12, color: "#999" }}>🟢 Live AI · Free</div>
        </nav>

        {/* ── CREATE TAB ── */}
        {activeTab === "create" && (
          <>
            {/* HERO */}
            <div style={s.hero}>
              <div style={s.heroGrid}>
                <div>
                  <div style={s.badge}><span style={s.dot} />Powered by Claude AI + Pollinations Image AI</div>
                  <h1 style={s.h1}>Create Ads That <span style={s.accent}>Actually</span> Convert</h1>
                  <p style={s.subtitle}>Generate AI-written ad copy, captions, hashtags, video scripts, storyboards AND real AI ad images — all free, all instant.</p>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button style={{ ...s.copyBtn, padding: "11px 24px", fontSize: 14, fontFamily: "'Syne', sans-serif", fontWeight: 700, borderRadius: 12 }} onClick={() => document.getElementById("gen-form").scrollIntoView({ behavior: "smooth" })}>✦ Generate My Ad</button>
                    <button style={{ ...s.actBtn, padding: "11px 20px", fontSize: 14, fontFamily: "'DM Sans', sans-serif" }} onClick={() => setActiveTab("about")}>Learn More</button>
                  </div>
                  <div style={s.statRow}>
                    {[["∞", "Free Always"], ["8", "Platforms"], ["6+", "Content Types"], ["Real", "AI Images"]].map(([n, l]) => (
                      <div key={l}><div style={s.statNum}>{n}</div><div style={s.statLabel}>{l}</div></div>
                    ))}
                  </div>
                </div>
                <div style={s.heroCard}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #e8430a, #ff8a5b)", flexShrink: 0 }} />
                    <div>
                      <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14 }}>AdGenius AI</div>
                      <div style={{ fontSize: 11, color: "#999" }}>Generating Instagram Ad + Image…</div>
                    </div>
                  </div>
                  <div style={{ background: "#f5f3ee", borderRadius: 12, padding: 14, marginBottom: 14, fontSize: 13, border: "1px solid rgba(0,0,0,.07)" }}>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 15, marginBottom: 5 }}>🚀 Level Up Your Morning</div>
                    <div style={{ color: "#555", lineHeight: 1.6 }}>Stop settling for ordinary. Our premium blends fuel the ambitious. ☕ Limited time — 30% off today.</div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {["📸 Instagram", "✓ AI Text", "🖼 AI Image", "Gen Z"].map(c => (
                      <span key={c} style={{ background: c.includes("✓") || c.includes("🖼") ? "#e8430a" : "#f5f3ee", color: c.includes("✓") || c.includes("🖼") ? "#fff" : "#777", border: "1px solid rgba(0,0,0,.09)", borderRadius: 100, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>{c}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* GENERATOR */}
            <div style={s.main} id="gen-form">
              <div style={s.card}>
                <div style={{ marginBottom: 28 }}>
                  <div style={s.secLabel}>AI Generator</div>
                  <div style={s.secTitle}>Build Your Complete Ad Campaign</div>
                </div>

                <div style={s.grid2}>
                  {/* ── LEFT: INPUTS ── */}
                  <div>
                    <div style={{ marginBottom: 16 }}>
                      <label style={s.label}>Product / Service *</label>
                      <input style={s.input} value={product} onChange={e => setProduct(e.target.value)} placeholder="e.g. Premium fitness app, Online shoe store, SaaS platform…" maxLength={120} />
                    </div>
                    <div style={{ marginBottom: 16 }}>
                      <label style={s.label}>Key Message / Offer</label>
                      <textarea style={s.textarea} value={message} onChange={e => setMessage(e.target.value)} placeholder="e.g. 50% off first order, Free 30-day trial, New summer collection…" maxLength={300} />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                      <div>
                        <label style={s.label}>Target Audience</label>
                        <select style={s.select} value={audience} onChange={e => setAudience(e.target.value)}>
                          {AUDIENCES.map(a => <option key={a} value={a}>{a || "General Audience"}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={s.label}>Region / Culture</label>
                        <select style={s.select} value={region} onChange={e => setRegion(e.target.value)}>
                          {REGIONS.map(r => <option key={r} value={r}>{r || "Global / Universal"}</option>)}
                        </select>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                      <div>
                        <label style={s.label}>Output Language</label>
                        <select style={s.select} value={language} onChange={e => setLanguage(e.target.value)}>
                          {LANGUAGES.map(l => <option key={l}>{l}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={s.label}>Image Count</label>
                        <select style={s.select} value={imageCount} onChange={e => setImageCount(+e.target.value)}>
                          {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} Image{n > 1 ? "s" : ""}</option>)}
                        </select>
                      </div>
                    </div>

                    <div style={{ marginBottom: 16 }}>
                      <label style={s.label}>Ad Tone</label>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {TONES.map(t => (
                          <div key={t} style={s.toneBtn(tone === t)} onClick={() => setTone(t)}>{t}</div>
                        ))}
                      </div>
                    </div>

                    <div style={{ marginBottom: 16 }}>
                      <label style={s.label}>Target Platform</label>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 7 }}>
                        {PLATFORMS.map(p => (
                          <div key={p.id} style={s.platBtn(platform === p.id)} onClick={() => setPlatform(p.id)}>
                            <div style={{ fontSize: 18, marginBottom: 2 }}>{p.icon}</div>
                            {p.label}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ marginBottom: 16 }}>
                      <label style={s.label}>Content to Generate</label>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                        {CONTENT_TYPES.map(t => (
                          <div key={t.id} style={s.typeBtn(selectedTypes.includes(t.id))} onClick={() => toggleType(t.id)}>{t.label}</div>
                        ))}
                      </div>
                    </div>

                    {selectedTypes.includes("image") && (
                      <div style={{ marginBottom: 16 }}>
                        <label style={s.label}>Image Style</label>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {IMAGE_STYLES.map(st => (
                            <div key={st} style={s.toneBtn(imageStyle === st)} onClick={() => setImageStyle(st)}>{st}</div>
                          ))}
                        </div>
                      </div>
                    )}

                    <button className="gen-btn" style={s.genBtn(loading)} disabled={loading} onClick={generateText}>
                      {loading ? "⟳ Generating with AI…" : "✦ Generate Full Ad Campaign"}
                    </button>
                  </div>

                  {/* ── RIGHT: OUTPUT ── */}
                  <div>
                    {progress > 0 && (
                      <div style={s.progWrap}>
                        <div style={s.progFill(progress)} />
                      </div>
                    )}

                    {!result && !loading && (
                      <div style={s.placeholder}>
                        <div style={{ fontSize: 48, opacity: .15 }}>✦</div>
                        <div style={{ fontSize: 14, textAlign: "center" }}>Your AI-generated ad content<br />will appear here</div>
                      </div>
                    )}

                    {loading && (
                      <div style={s.placeholder}>
                        <div style={{ fontSize: 32, animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</div>
                        <div style={{ fontSize: 14 }}>AI is crafting your ad…</div>
                      </div>
                    )}

                    {result && !loading && (
                      <div>
                        {/* Ad Copy */}
                        {result.adcopy && (
                          <div style={s.outBlock}>
                            <div style={s.outBlockTop}>
                              <span style={s.outLbl}>Ad Copy · {platform}</span>
                              <SmallCopyBtn text={`${result.adcopy.headline}\n${result.adcopy.body}`} id="adcopy" />
                            </div>
                            <div style={s.outHeadline}>{result.adcopy.headline}</div>
                            <div style={s.outBody}>{result.adcopy.body}</div>
                          </div>
                        )}

                        {/* Caption */}
                        {result.caption && (
                          <div style={s.outBlock}>
                            <div style={s.outBlockTop}>
                              <span style={s.outLbl}>Caption</span>
                              <SmallCopyBtn text={result.caption} id="caption" />
                            </div>
                            <div style={s.outBody}>{result.caption}</div>
                          </div>
                        )}

                        {/* Slogan */}
                        {result.slogan && (
                          <div style={s.outBlock}>
                            <div style={s.outBlockTop}>
                              <span style={s.outLbl}>Slogan</span>
                              <SmallCopyBtn text={result.slogan} id="slogan" />
                            </div>
                            <div style={s.outSlogan}>"{result.slogan}"</div>
                          </div>
                        )}

                        {/* Hashtags */}
                        {result.hashtags && (
                          <div style={s.outBlock}>
                            <div style={s.outBlockTop}>
                              <span style={s.outLbl}>Hashtags</span>
                              <SmallCopyBtn text={result.hashtags.join(" ")} id="hashtags" />
                            </div>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                              {result.hashtags.map(h => (
                                <span key={h} style={s.hashTag} onClick={() => copyText(h, h)}>{h}</span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* CTA Variants */}
                        {result.cta && (
                          <div style={s.outBlock}>
                            <div style={s.outBlockTop}>
                              <span style={s.outLbl}>CTA Variants</span>
                              <SmallCopyBtn text={result.cta.join("\n")} id="cta" />
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                              {result.cta.map((c, i) => (
                                <div key={i} style={{ background: "#fff", border: "1.5px solid rgba(0,0,0,.08)", borderRadius: 9, padding: "8px 12px", fontSize: 13, fontWeight: 600, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                  <span>{c}</span>
                                  <SmallCopyBtn text={c} id={`cta_${i}`} />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Video Script */}
                        {result.script && (
                          <div style={s.outBlock}>
                            <div style={s.outBlockTop}>
                              <span style={s.outLbl}>Video Script · {result.script.duration || "30s"}</span>
                              <SmallCopyBtn text={Object.values(result.script).join("\n")} id="script" />
                            </div>
                            {[["🎣 Hook", result.script.hook], ["😟 Problem", result.script.problem], ["💡 Solution", result.script.solution], ["⭐ Proof", result.script.proof], ["👉 CTA", result.script.cta]].map(([label, val]) => val && (
                              <div key={label} style={{ marginBottom: 8, paddingBottom: 8, borderBottom: "1px solid rgba(0,0,0,.06)" }}>
                                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "#e8430a", marginBottom: 3 }}>{label}</div>
                                <div style={s.outBody}>{val}</div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Storyboard */}
                        {result.storyboard && (
                          <div style={s.outBlock}>
                            <div style={s.outBlockTop}>
                              <span style={s.outLbl}>Storyboard</span>
                              <SmallCopyBtn text={result.storyboard.map(f => `Scene ${f.scene}: ${f.title}\nVisual: ${f.visual}\nText: ${f.text}\nDuration: ${f.duration}`).join("\n\n")} id="sb" />
                            </div>
                            <div style={s.sbGrid}>
                              {result.storyboard.map(frame => (
                                <div key={frame.scene} style={s.sbFrame}>
                                  <div style={s.sbNum}>Scene {frame.scene} · {frame.duration}</div>
                                  <div style={s.sbTitle}>{frame.title}</div>
                                  <div style={{ ...s.sbText, color: "#777", marginBottom: 5 }}><b>Visual:</b> {frame.visual}</div>
                                  <div style={s.sbText}><b>Text:</b> {frame.text}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                          <button className="act-btn-hov" style={s.copyBtn} onClick={copyAll}>📋 Copy All</button>
                          <button className="act-btn-hov" style={s.actBtn} onClick={generateText}>↺ Regenerate</button>
                          {selectedTypes.includes("image") && (
                            <button className="act-btn-hov" style={s.actBtn} onClick={regenImages}>🖼 New Images</button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* ── AI IMAGES SECTION ── */}
              {(images.length > 0 || imageLoading) && (
                <div style={s.card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                    <div>
                      <div style={s.secLabel}>AI Ad Images</div>
                      <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 22, letterSpacing: "-.5px" }}>
                        Generated Visual Ads
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="act-btn-hov" style={s.actBtn} onClick={regenImages}>↺ New Variations</button>
                      <div>
                        <label style={{ fontSize: 11, color: "#999", display: "block", marginBottom: 4, textAlign: "right" }}>Style</label>
                        <select style={{ ...s.select, width: "auto", fontSize: 12, padding: "7px 30px 7px 10px" }} value={imageStyle} onChange={e => setImageStyle(e.target.value)}>
                          {IMAGE_STYLES.map(st => <option key={st}>{st}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>

                  {imageLoading ? (
                    <div style={s.imgGrid}>
                      {Array.from({ length: imageCount }).map((_, i) => (
                        <div key={i} style={{ ...s.imgCard, aspectRatio: "1/1", minHeight: 240 }}>
                          <div className="shimmer" style={{ width: "100%", height: "100%", minHeight: 240 }} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={s.imgGrid}>
                      {images.map((url, i) => (
                        <div key={i} style={s.imgCard}>
                          <img
                            src={url}
                            alt={`AI Ad ${i + 1}`}
                            style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover" }}
                            onError={e => { e.target.src = `https://placehold.co/600x600/f5f3ee/999?text=Generating...`; }}
                          />
                          <div style={s.imgOverlay}>
                            <button style={{ ...s.actBtn, fontSize: 11, padding: "5px 12px", background: "rgba(255,255,255,.9)" }} onClick={() => window.open(url, "_blank")}>🔍 View</button>
                            <button style={{ ...s.actBtn, fontSize: 11, padding: "5px 12px", background: "rgba(255,255,255,.9)" }} onClick={() => downloadImage(url, i)}>⬇ Download</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ marginTop: 16, padding: 14, background: "#f5f3ee", borderRadius: 12, fontSize: 12, color: "#999", border: "1px solid rgba(0,0,0,.06)" }}>
                    <strong style={{ color: "#777" }}>💡 Image Tip:</strong> Click <b>New Variations</b> to generate fresh images. Change the <b>Image Style</b> for different aesthetics (Photorealistic, Luxury, Bold, etc.). Images are generated by Pollinations AI — free and instant.
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* ── HISTORY TAB ── */}
        {activeTab === "history" && (
          <div style={s.main}>
            <div style={{ paddingTop: 40 }}>
              <div style={s.secLabel}>Your Campaigns</div>
              <div style={{ ...s.secTitle, marginBottom: 28 }}>Generation History</div>
              {history.length === 0 ? (
                <div style={{ ...s.card, textAlign: "center", padding: 60 }}>
                  <div style={{ fontSize: 48, marginBottom: 12, opacity: .3 }}>✦</div>
                  <div style={{ color: "#999" }}>No generations yet. Go to <b>Create</b> to get started!</div>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
                    <button className="act-btn-hov" style={s.actBtn} onClick={() => { setHistory([]); localStorage.removeItem("adg_hist"); showToast("History cleared"); }}>Clear All</button>
                  </div>
                  {history.map((h, i) => (
                    <div key={i} className="hist-item-hov" style={s.histItem} onClick={() => { setResult(h.result); setProduct(h.product); setActiveTab("create"); }}>
                      <span style={s.histBadge}>{h.platform}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{h.product}</div>
                        <div style={{ fontSize: 12, color: "#999" }}>Types: {h.types?.join(", ")}</div>
                      </div>
                      <span style={{ fontSize: 11, color: "#bbb" }}>{h.time}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        )}

        {/* ── ABOUT TAB ── */}
        {activeTab === "about" && (
          <div style={s.main}>
            <div style={{ paddingTop: 40 }}>
              <div style={s.secLabel}>About</div>
              <div style={{ ...s.secTitle, marginBottom: 40 }}>Everything AdGenius Does</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 18 }}>
                {[
                  ["🤖", "Real Claude AI", "Powered by Anthropic's Claude — state-of-the-art AI. Every piece of content is freshly generated, never templated or recycled."],
                  ["🖼", "AI Ad Images", "Real image generation via Pollinations AI (free, no key needed). Get photorealistic, luxury, cinematic or bold ad visuals instantly."],
                  ["🎯", "Audience Targeting", "Tailor messaging to Gen Z, Millennials, Professionals, Parents, Entrepreneurs, Gamers and more."],
                  ["🌍", "Regional Intelligence", "Content that feels local. Understands cultural nuances across MENA, Gulf, Asia, Europe, Americas."],
                  ["📱", "8 Platforms", "Instagram, Google, YouTube, TikTok, Facebook, LinkedIn, X/Twitter, Snapchat — each with platform-native tone."],
                  ["🎬", "Video Scripts", "Full 30-second video scripts with hook, problem, solution, proof, and CTA — production-ready."],
                  ["🎞", "Storyboards", "Scene-by-scene visual storyboards with timing, visual description, and overlay text."],
                  ["🌐", "10+ Languages", "Native generation in Arabic, English, French, Spanish, Hindi, Turkish, and more."],
                  ["📋", "History Saved", "All your generations are saved locally — revisit and reuse past campaigns anytime."],
                ].map(([icon, title, desc]) => (
                  <div key={title} style={s.card}>
                    <div style={{ fontSize: 28, marginBottom: 12 }}>{icon}</div>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{title}</div>
                    <div style={{ fontSize: 13, color: "#777", lineHeight: 1.65 }}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FOOTER */}
        <div style={{ borderTop: "1px solid rgba(0,0,0,.07)", marginTop: 20 }}>
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 40px", display: "flex", justifyContent: "space-between", alignItems: "center", color: "#999", fontSize: 13 }}>
            <div style={s.logo}>Ad<span style={s.logoAccent}>Genius</span></div>
            <div>Powered by Claude AI (text) + Pollinations AI (images) · 100% Free</div>
            <div>© 2025 AdGenius</div>
          </div>
        </div>
      </div>

      {/* TOAST */}
      {toast && <div style={s.toast(toast.type)}>{toast.type === "success" ? "✓ " : toast.type === "error" ? "✗ " : "ℹ "}{toast.msg}</div>}
    </>
  );
}
