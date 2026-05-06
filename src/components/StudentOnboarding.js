import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API } from '../lib/api';

// ── Design tokens ───────────────────────────────────────────────────
const T = {
  purple:     "#6C47FF",
  purpleLight:"#EEE9FF",
  purpleMid:  "#D6CCFF",
  ink:        "#0F0F1A",
  inkMid:     "#4A4A68",
  inkLight:   "#9898B0",
  border:     "#E8E8F0",
  surface:    "#F7F7FB",
  white:      "#FFFFFF",
  green:      "#16A34A",
  greenLight: "#DCFCE7",
};

const ACCENT_COLORS = [
  { base: "#6C47FF", light: "#EEE9FF" },
  { base: "#0EA5E9", light: "#E0F2FE" },
  { base: "#EC4899", light: "#FCE7F3" },
  { base: "#F59E0B", light: "#FEF3C7" },
  { base: "#10B981", light: "#D1FAE5" },
];

// ── Helper: safely extract a string from a value that might be object/primitive
const safeStr = (val, fallback = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  if (typeof val === "object") return val.name ?? val.label ?? val.code ?? fallback;
  return String(val);
};

const withAccent = (items) => items.map((item, index) => ({
  ...item,
  accent: ACCENT_COLORS[index % ACCENT_COLORS.length],
}));

// ── Normalize API objects to guarantee all fields are primitives ──
// Prevents nested objects (e.g. cls.section, cls.grade as object) from
// leaking into JSX and causing "Objects are not valid as React child".
const normalizeClass = (cls) => ({
  id:       cls.id,
  name:     safeStr(cls.name),
  grade:    safeStr(cls.grade),
  schoolId: cls.schoolId ?? "",
  // drop nested `section` object entirely — not needed for display
});

const normalizeBranch = (b) => ({
  id:       b.id,
  name:     safeStr(b.name),
  code:     safeStr(b.code),
  schoolId: b.schoolId ?? "",
});

// ── Splash ──────────────────────────────────────────────────────────
function SplashScreen({ onDone }) {
  const [phase, setPhase] = useState("in");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("hold"), 500);
    const t2 = setTimeout(() => setPhase("out"),  2600);
    const t3 = setTimeout(onDone, 3300);
    return () => [t1,t2,t3].forEach(clearTimeout);
  }, [onDone]);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999,
      background: T.white,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      transition: "opacity 0.6s ease",
      opacity: phase === "out" ? 0 : 1,
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 4,
        background: `linear-gradient(90deg, ${T.purple}, #EC4899, #0EA5E9)`,
      }} />
      <div style={{
        position: "absolute", width: 500, height: 500, borderRadius: "50%",
        background: T.purpleLight, opacity: 0.45,
        transform: phase === "in" ? "scale(0.82)" : "scale(1)",
        transition: "transform 1.1s cubic-bezier(0.34,1.56,0.64,1)",
      }} />
      <div style={{
        position: "relative", textAlign: "center",
        transform: phase === "in" ? "translateY(20px)" : "translateY(0)",
        opacity: phase === "in" ? 0 : 1,
        transition: "all 0.7s cubic-bezier(0.34,1.56,0.64,1)",
      }}>
        <div style={{
          fontSize: "clamp(36px,8vw,58px)", fontWeight: 800,
          margin: "0 auto 28px",
          background: "linear-gradient(90deg, #fca5a5 0%, #fb923c 25%, #ef4444 50%, #fb923c 75%, #fca5a5 100%)",
          backgroundSize: "200% auto",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          animation: "shimmer 3s linear infinite",
          letterSpacing: "-0.02em",
        }}>
          FunwitAI
        </div>
        <h1 style={{
          fontSize: "clamp(26px,5vw,46px)", fontWeight: 800,
          color: T.ink, margin: "0 0 10px", lineHeight: 1.12,
          fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
          letterSpacing: "-0.025em",
        }}>
          AI Learning Cockpit
        </h1>
        <p style={{
          color: T.inkLight, fontSize: 15, margin: "0 0 40px",
          fontFamily: "system-ui, sans-serif", letterSpacing: "0.01em",
        }}>
          Real AI Projects · Real World Impact
        </p>
        <div style={{ display: "flex", gap: 7, justifyContent: "center" }}>
          {[0,1,2].map(i => (
            <div key={i} style={{
              width: 7, height: 7, borderRadius: "50%",
              background: T.purple,
              animation: `splashBounce 1.1s ${i * 0.18}s ease-in-out infinite`,
            }} />
          ))}
        </div>
      </div>
      <div style={{
        position: "absolute", bottom: 28,
        fontSize: 12, color: T.inkLight,
        fontFamily: "system-ui, sans-serif",
      }}>
        Setting up your experience…
      </div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
        @keyframes splashBounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        @keyframes shimmer { 0%{background-position:0% center} 100%{background-position:200% center} }
      `}</style>
    </div>
  );
}

// ── Step shell ──────────────────────────────────────────────────────
function StepShell({ children, title, subtitle, back, stepNum, totalSteps = 3, onHome }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), 40); return () => clearTimeout(t); }, [stepNum]);

  return (
    <div style={{
      minHeight: "100vh", background: T.surface,
      display: "flex", flexDirection: "column",
      fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    }}>
      <div style={{ height: 4, background: `linear-gradient(90deg, ${T.purple}, #EC4899, #0EA5E9)` }} />
      <div style={{
        background: T.white, borderBottom: `1px solid ${T.border}`,
        padding: "14px 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "relative",
      }}>
        <button
          onClick={onHome}
          style={{
            background: "none", border: `1px solid ${T.border}`,
            color: T.inkMid, padding: "6px 14px", borderRadius: 8,
            cursor: "pointer", fontSize: 12, fontFamily: "inherit",
            display: "inline-flex", alignItems: "center", gap: 5,
            transition: "all 0.18s", whiteSpace: "nowrap",
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = T.purple; e.currentTarget.style.color = T.purple; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.inkMid; }}
        >
          ← Home
        </button>
        <div style={{
          position: "absolute", left: "50%", transform: "translateX(-50%)",
          fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em",
          background: "linear-gradient(90deg, #fca5a5 0%, #fb923c 25%, #ef4444 50%, #fb923c 75%, #fca5a5 100%)",
          backgroundSize: "200% auto",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          animation: "shimmer 3s linear infinite",
        }}>
          FunwitAI
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} style={{
              height: 5,
              width: i < stepNum ? 30 : 14,
              borderRadius: 3,
              background: i < stepNum ? T.purple : T.border,
              transition: "all 0.4s cubic-bezier(0.34,1.56,0.64,1)",
            }} />
          ))}
          <span style={{ fontSize: 12, color: T.inkLight, marginLeft: 4 }}>
            {stepNum} / {totalSteps}
          </span>
        </div>
      </div>
      <div style={{
        flex: 1, display: "flex", justifyContent: "center",
        padding: "48px 24px 72px",
      }}>
        <div style={{
          width: "100%", maxWidth: 620,
          opacity: vis ? 1 : 0,
          transform: vis ? "translateY(0)" : "translateY(16px)",
          transition: "opacity 0.42s ease, transform 0.42s ease",
        }}>
          {back && (
            <button onClick={back} style={{
              background: "none", border: `1px solid ${T.border}`,
              color: T.inkMid, padding: "7px 16px", borderRadius: 8,
              cursor: "pointer", fontSize: 13, fontFamily: "inherit",
              display: "inline-flex", alignItems: "center", gap: 6,
              marginBottom: 28, transition: "all 0.18s",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = T.purple; e.currentTarget.style.color = T.purple; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.inkMid; }}>
              ← Back
            </button>
          )}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: T.purpleLight, borderRadius: 20,
            padding: "4px 14px", fontSize: 11, color: T.purple,
            fontWeight: 700, letterSpacing: "0.1em",
            textTransform: "uppercase", marginBottom: 16,
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%",
              background: T.purple, display: "inline-block",
              animation: "blink 2s ease-in-out infinite",
            }} />
            New Student Setup
          </div>
          <h2 style={{
            fontSize: "clamp(22px,4vw,30px)", fontWeight: 800,
            color: T.ink, margin: "0 0 6px", letterSpacing: "-0.02em",
          }}>
            {title}
          </h2>
          {subtitle && (
            <p style={{ color: T.inkLight, fontSize: 15, margin: "0 0 32px" }}>
              {subtitle}
            </p>
          )}
          {children}
        </div>
      </div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes shimmer { 0%{background-position:0% center} 100%{background-position:200% center} }
      `}</style>
    </div>
  );
}

// ── Card ────────────────────────────────────────────────────────────
function Card({ onClick, children, accent, delay = 0 }) {
  const [hov, setHov] = useState(false);
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), delay); return () => clearTimeout(t); }, [delay]);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: "100%",
        background: hov ? accent.light : T.white,
        border: `1.5px solid ${hov ? accent.base : T.border}`,
        borderRadius: 14, padding: "18px 20px",
        cursor: "pointer", textAlign: "left",
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
        boxShadow: hov
          ? `0 4px 20px rgba(0,0,0,0.06), 0 0 0 3px ${accent.light}`
          : "0 1px 3px rgba(0,0,0,0.04)",
        transform: vis
          ? hov ? "translateY(-2px)" : "translateY(0)"
          : "translateY(14px)",
        opacity: vis ? 1 : 0,
        transition: "all 0.22s cubic-bezier(0.34,1.56,0.64,1)",
      }}
    >
      {children}
    </button>
  );
}

// ── Success ─────────────────────────────────────────────────────────
function SuccessScreen({ sel }) {
  // sel at step 3 is a flat object — extract display strings safely
  const pills = [
    sel.gradeGroupLabel ?? safeStr(sel.group),
    sel.className       ?? safeStr(sel.class),
    sel.branchName      ?? safeStr(sel.section),
  ].filter(Boolean);

  return (
    <div style={{
      minHeight: "100vh", background: T.surface,
      display: "flex", flexDirection: "column",
      fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    }}>
      <div style={{ height: 4, background: `linear-gradient(90deg, ${T.purple}, #EC4899, #0EA5E9)` }} />
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", maxWidth: 400, padding: "0 24px" }}>
          <div style={{
            width: 72, height: 72, borderRadius: "50%",
            background: T.greenLight,
            border: `2px solid ${T.green}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 24px",
            animation: "popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both",
          }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <path d="M5 13l4 4L19 7" stroke={T.green} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h2 style={{
            fontSize: 28, fontWeight: 800, color: T.ink,
            margin: "0 0 8px", letterSpacing: "-0.02em",
          }}>
            You're all set!
          </h2>
          <p style={{ color: T.inkLight, fontSize: 15, margin: "0 0 28px" }}>
            Welcome to YTRY LABS AI Learning Cockpit
          </p>
          {/* Summary pills — all values are guaranteed strings */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", marginBottom: 36 }}>
            {pills.map((item, i) => (
              <span key={i} style={{
                background: T.purpleLight, color: T.purple,
                padding: "6px 16px", borderRadius: 20,
                fontSize: 13, fontWeight: 600,
              }}>
                {item}
              </span>
            ))}
          </div>
          <p style={{ color: T.inkLight, fontSize: 13 }}>Taking you to your dashboard…</p>
          <div style={{
            height: 3, background: T.border, borderRadius: 2,
            marginTop: 14, overflow: "hidden",
          }}>
            <div style={{
              height: "100%", background: T.purple, borderRadius: 2,
              animation: "loadBar 1.6s ease forwards",
            }} />
          </div>
        </div>
      </div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&display=swap');
        @keyframes popIn { 0%{transform:scale(0.5);opacity:0} 100%{transform:scale(1);opacity:1} }
        @keyframes loadBar { 0%{width:0%} 100%{width:100%} }
      `}</style>
    </div>
  );
}

// ── Main ────────────────────────────────────────────────────────────
export default function StudentOnboarding({ onComplete }) {
  const navigate = useNavigate();
  const { logout, completeOnboarding, setUser } = useAuth();
  const [splash, setSplash]           = useState(true);
  const [step, setStep]               = useState(0);
  const [sel, setSel]                 = useState({ group: null, class: null, section: null });
  const [schoolId, setSchoolId]       = useState("");
  const [groups, setGroups]           = useState([]);
  const [classes, setClasses]         = useState([]);
  const [sections, setSections]       = useState([]);
  const [loadingSetup, setLoadingSetup] = useState(false);
  const [setupError, setSetupError]   = useState("");

  const readApiData = async (res, fallbackMessage) => {
    const json = await res.json();
    if (!json.success) throw new Error(json.message || fallbackMessage);
    return json.data || [];
  };

  useEffect(() => {
    const loadSetup = async () => {
      setLoadingSetup(true);
      setSetupError("");
      try {
        const schools = await readApiData(await API.setup.getSchools(), "Failed to fetch schools");
        const selectedSchool = schools[0];
        if (!selectedSchool) throw new Error("No schools found");

        setSchoolId(selectedSchool.id);
        const [gradeGroups, branchData] = await Promise.all([
          readApiData(await API.setup.getGradeGroups(selectedSchool.id), "Failed to fetch grade groups"),
          readApiData(await API.setup.getBranches(selectedSchool.id), "Failed to fetch sections"),
        ]);

        console.log("GRADE GROUPS:", gradeGroups);
        console.log("BRANCH DATA:", branchData);

        setGroups(withAccent(gradeGroups));
        setSections(withAccent(branchData.map(normalizeBranch)));
      } catch (err) {
        setSetupError(err.message || "Failed to load student setup");
      }
      setLoadingSetup(false);
    };
    loadSetup();
  }, []);

  const loadClasses = async (group) => {
    setLoadingSetup(true);
    setSetupError("");
    try {
      const classData = await readApiData(
        await API.setup.getClasses(schoolId, group.id),
        "Failed to fetch classes"
      );

      console.log("CLASS DATA:", classData);

      setClasses(withAccent(classData.map(normalizeClass)));
      return true;
    } catch (err) {
      setSetupError(err.message || "Failed to load classes");
      return false;
    } finally {
      setLoadingSetup(false);
    }
  };

  const handleGroup = async (group) => {
    setSel({ group, class: null, section: null });
    const ok = await loadClasses(group);
    if (ok) setStep(1);
  };

  const handleClass = (cls) => {
    setSel(s => ({ ...s, class: cls, section: null }));
    setStep(2);
  };

const handleSection = (section) => {
  const final = {
    ...sel,
    section,
    schoolId,
    gradeGroupId:    sel.group?.id,
    gradeGroupLabel: safeStr(sel.group?.label ?? sel.group),
    classId:         sel.class?.id,
    className:       safeStr(sel.class?.name ?? sel.class),
    grade:           safeStr(sel.class?.grade),
    branchId:        section.id,
    branchName:      safeStr(section.name ?? section),
  };

  console.log("🎓 Onboarding Complete - Final Profile Data:", final);

  // ✅ This updates AuthContext AND localStorage with classId
  completeOnboarding(final);

  setSel(final);
  setStep(3);
  setTimeout(() => onComplete?.(final), 1800);
};

  if (splash) return <SplashScreen onDone={() => setSplash(false)} />;
  if (step === 3) return <SuccessScreen sel={sel} />;

  if (loadingSetup && step === 0) {
    return (
      <StepShell stepNum={1} title="Choose Your Grade Group"
        subtitle="Loading your school setup..."
        onHome={() => { logout(); navigate('/aicockpit'); }}>
        <div style={{
          background: T.white, border: `1px solid ${T.border}`,
          borderRadius: 14, padding: 24, color: T.inkLight, fontWeight: 600,
        }}>
          Loading grade groups...
        </div>
      </StepShell>
    );
  }

  if (setupError && step === 0) {
    return (
      <StepShell stepNum={1} title="Choose Your Grade Group"
        subtitle="We could not load your setup options"
        onHome={() => { logout(); navigate('/aicockpit'); }}>
        <div style={{
          background: T.white, border: `1px solid ${T.border}`,
          borderRadius: 14, padding: 24, color: "#DC2626", fontWeight: 600,
        }}>
          {setupError}
        </div>
      </StepShell>
    );
  }

  // ── Step 0 — Grade group ────────────────────────────────────────
  if (step === 0) return (
    <StepShell stepNum={1} title="Choose Your Grade Group"
      subtitle="Select the group that matches your current grade level"
      onHome={() => { logout(); navigate('/aicockpit'); }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {groups.map((g, i) => (
          <Card key={g.id} onClick={() => handleGroup(g)} accent={g.accent} delay={i * 70}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{
                width: 50, height: 50, borderRadius: 12, flexShrink: 0,
                background: g.accent.light,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
              }}>
                {i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 16, color: T.ink }}>
                  {safeStr(g.label)}
                </div>
                <div style={{ fontSize: 13, color: T.inkLight, marginTop: 2 }}>
                  {safeStr(g.desc)}
                </div>
              </div>
              <div style={{
                fontSize: 12, color: g.accent.base, background: g.accent.light,
                padding: "4px 12px", borderRadius: 20, fontWeight: 600, whiteSpace: "nowrap",
              }}>
                {g.gradeCount || g.grades?.length || 0} grades
              </div>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path d="M9 18l6-6-6-6" stroke={T.inkLight} strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
          </Card>
        ))}
      </div>
    </StepShell>
  );

  // ── Step 1 — Class ──────────────────────────────────────────────
  if (step === 1) {
    const g = sel.group;
    return (
      <StepShell stepNum={2} title="Select Your Class"
        subtitle={`You selected ${safeStr(g?.label)} — now pick your class`}
        back={() => setStep(0)}
        onHome={() => { logout(); navigate('/aicockpit'); }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
          {loadingSetup && (
            <div style={{ gridColumn: "1 / -1", color: T.inkLight, fontWeight: 600 }}>Loading classes...</div>
          )}
          {!loadingSetup && classes.length === 0 && (
            <div style={{ gridColumn: "1 / -1", color: T.inkLight, fontWeight: 600 }}>No classes found for this grade group.</div>
          )}
          {classes.map((cls, i) => {
            const acc = cls.accent || g.accent;
            // grade might be a nested object — extract safely
            const gradeDisplay = safeStr(cls.grade) || safeStr(cls.name).replace(/\D/g, "") || "?";
            const nameDisplay  = safeStr(cls.name) || safeStr(cls.grade);
            return (
              <Card key={cls.id} onClick={() => handleClass(cls)} accent={acc} delay={i * 55}>
                <div style={{ textAlign: "center", padding: "14px 0" }}>
                  <div style={{
                    fontSize: 38, fontWeight: 800, color: acc.base,
                    lineHeight: 1, letterSpacing: "-0.02em",
                  }}>
                    {gradeDisplay}
                  </div>
                  <div style={{ color: T.inkLight, fontSize: 12, marginTop: 6, fontWeight: 500 }}>
                    {nameDisplay}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </StepShell>
    );
  }

  // ── Step 2 — Section ────────────────────────────────────────────
  if (step === 2) {
    const cls = sel.class;
    const clsName = safeStr(cls?.name ?? cls);

    return (
      <StepShell stepNum={3}
        title="Choose Your Section"
        subtitle={`${clsName} — Select your section`}
        back={() => setStep(1)}
        onHome={() => { logout(); navigate('/aicockpit'); }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
          {sections.length === 0 && (
            <div style={{ gridColumn: "1 / -1", color: T.inkLight, fontWeight: 600 }}>No sections found for this school.</div>
          )}
          {sections.map((sec, i) => {
            const acc = sec.accent || ACCENT_COLORS[i % ACCENT_COLORS.length];
            // name might be an object — extract safely
            const secName = safeStr(sec.name ?? sec);
            return (
              <Card key={sec.id} onClick={() => handleSection(sec)} accent={acc} delay={i * 55}>
                <div style={{ padding: "28px 24px" }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: 14,
                    background: acc.light,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: 18,
                  }}>
                    {i === 0 ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill={acc.base} opacity="0.2"/>
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke={acc.base} strokeWidth="1.8" strokeLinejoin="round"/>
                        <circle cx="12" cy="9" r="2.5" fill={acc.base}/>
                      </svg>
                    ) : (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <rect x="3" y="3" width="8" height="8" rx="2" fill={acc.base} opacity="0.2"/>
                        <rect x="3" y="3" width="8" height="8" rx="2" stroke={acc.base} strokeWidth="1.8"/>
                        <rect x="13" y="3" width="8" height="8" rx="2" fill={acc.base} opacity="0.2"/>
                        <rect x="13" y="3" width="8" height="8" rx="2" stroke={acc.base} strokeWidth="1.8"/>
                        <rect x="3" y="13" width="8" height="8" rx="2" fill={acc.base} opacity="0.2"/>
                        <rect x="3" y="13" width="8" height="8" rx="2" stroke={acc.base} strokeWidth="1.8"/>
                        <rect x="13" y="13" width="8" height="8" rx="2" fill={acc.base} opacity="0.2"/>
                        <rect x="13" y="13" width="8" height="8" rx="2" stroke={acc.base} strokeWidth="1.8"/>
                      </svg>
                    )}
                  </div>
                  <div style={{
                    fontSize: 22, fontWeight: 800,
                    color: acc.base, lineHeight: 1.2,
                    letterSpacing: "-0.015em", marginBottom: 8,
                  }}>
                    {secName}
                  </div>
                  <div style={{
                    color: T.inkLight, fontSize: 12, fontWeight: 500,
                    display: "flex", alignItems: "center", gap: 6,
                  }}>
                    <span style={{
                      width: 6, height: 6, borderRadius: "50%",
                      background: acc.base, display: "inline-block", flexShrink: 0,
                    }} />
                    Campus Location
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </StepShell>
    );
  }
}