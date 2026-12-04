import { useMemo, useState, type ReactNode } from "react";

type Page =
  | "landing"
  | "overview"
  | "report"
  | "patterns"
  | "matches"
  | "journey"
  | "trends"
  | "safety"
  | "reports"
  | "settings"
  | "admin";

type IconName =
  | "shield"
  | "grid"
  | "plus"
  | "search"
  | "nodes"
  | "match"
  | "chart"
  | "life"
  | "file"
  | "settings"
  | "bell"
  | "arrow"
  | "check"
  | "chevron"
  | "lock"
  | "info"
  | "alert"
  | "menu"
  | "user"
  | "eye"
  | "clock"
  | "wallet"
  | "link"
  | "briefcase"
  | "shopping"
  | "phone";

const iconPaths: Record<IconName, ReactNode> = {
  shield: <><path d="M12 3 5 6v5c0 4.6 2.8 8.1 7 10 4.2-1.9 7-5.4 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>,
  grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  nodes: <><circle cx="6" cy="6" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="12" cy="18" r="2" /><path d="m8 7 3 9m5-9-3 9M8 6h8" /></>,
  match: <><path d="M8 7h11l-3-3m3 3-3 3M16 17H5l3-3m-3 3 3 3" /></>,
  chart: <><path d="M4 19V5m0 14h16" /><path d="m7 15 4-5 3 3 5-7" /></>,
  life: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /><path d="m5.6 5.6 4.3 4.3m4.2 4.2 4.3 4.3m0-12.8-4.3 4.3m-4.2 4.2-4.3 4.3" /></>,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19 13.5v-3l-2-.6-.7-1.7 1-1.9-2.1-2.1-1.9 1-1.8-.7L11 2H8l-.6 2.5-1.7.7-2-1-2 2.1 1 1.9L2 10v3l2.5.6.7 1.7-1 2 2.1 2 1.9-1 1.8.7.5 2h3l.6-2 1.7-.7 2 1 2-2.1-1-1.9.7-1.8Z" /></>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 8h18c0-1-3-1-3-8M10 21h4" /></>,
  arrow: <><path d="M5 12h14m-5-5 5 5-5 5" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8v.1" /></>,
  alert: <><path d="M12 3 2.8 20h18.4L12 3Z" /><path d="M12 9v5m0 3v.1" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  wallet: <><path d="M4 6h15v13H4zM4 6l12-3v3" /><path d="M14 11h7v4h-7z" /></>,
  link: <><path d="m10 13 4-4m-6 7-2 2a4 4 0 0 1-6-6l3-3a4 4 0 0 1 6 0m7-1 2-2a4 4 0 0 1 6 6l-3 3a4 4 0 0 1-6 0" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V4h6v3m-12 5h18M10 12v2h4v-2" /></>,
  shopping: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 10V6a3 3 0 0 1 6 0v4" /></>,
  phone: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name]}</svg>;
}

function Button({ children, variant = "primary", icon, onClick, type = "button", disabled = false }: { children: ReactNode; variant?: "primary" | "secondary" | "ghost" | "danger"; icon?: IconName; onClick?: () => void; type?: "button" | "submit"; disabled?: boolean }) {
  return <button className={`btn btn-${variant}`} type={type} onClick={onClick} disabled={disabled}>{children}{icon && <Icon name={icon} size={17} />}</button>;
}

const nav = [
  { id: "overview" as Page, label: "Overview", icon: "grid" as IconName },
  { id: "report" as Page, label: "Report an Incident", icon: "plus" as IconName },
  { id: "patterns" as Page, label: "Explore Fraud Patterns", icon: "nodes" as IconName },
  { id: "matches" as Page, label: "Similar Incidents", icon: "match" as IconName },
  { id: "trends" as Page, label: "Fraud Trends", icon: "chart" as IconName },
  { id: "safety" as Page, label: "Safety Center", icon: "life" as IconName },
  { id: "reports" as Page, label: "My Reports", icon: "file" as IconName },
  { id: "settings" as Page, label: "Settings", icon: "settings" as IconName },
];

const categories = [
  { name: "UPI or Payment Fraud", icon: "wallet" as IconName, count: "284 sample reports" },
  { name: "Investment Scam", icon: "chart" as IconName, count: "196 sample reports" },
  { name: "Phishing or Malicious Link", icon: "link" as IconName, count: "167 sample reports" },
  { name: "Online Shopping Fraud", icon: "shopping" as IconName, count: "124 sample reports" },
  { name: "Job Scam", icon: "briefcase" as IconName, count: "98 sample reports" },
  { name: "Sextortion or Online Blackmail", icon: "phone" as IconName, count: "76 sample reports" },
  { name: "Identity Theft", icon: "user" as IconName, count: "63 sample reports" },
  { name: "Other Online Fraud", icon: "alert" as IconName, count: "45 sample reports" },
];

const incidents = [
  { id: "FL-240184", score: 91, category: "Investment Scam", summary: "Contacted through a messaging group with an offer to access exclusive stock tips. Small returns appeared before a larger deposit was requested.", stages: ["WhatsApp contact", "Initial profits", "More funds requested", "Withdrawal blocked"], outcome: "₹48,000 reported loss", platform: "WhatsApp" },
  { id: "FL-240163", score: 87, category: "Investment Scam", summary: "A social media advertisement led to a trading dashboard that showed rapid gains but required a release fee before withdrawal.", stages: ["Social ad", "Fake dashboard", "Fees requested", "Withdrawal blocked"], outcome: "Reported to payment provider", platform: "Instagram" },
  { id: "FL-240109", score: 79, category: "Investment Scam", summary: "An unknown contact offered trading guidance and shared screenshots of returns. Communication stopped after a transfer.", stages: ["Unknown contact", "Profit proof", "Transfer made", "Contact stopped"], outcome: "₹22,500 reported loss", platform: "Telegram" },
];

function App() {
  const [page, setPage] = useState<Page>("landing");
  const [drawer, setDrawer] = useState(false);
  const [reportCategory, setReportCategory] = useState("Investment Scam");
  const [submitted, setSubmitted] = useState(false);
  const navigate = (next: Page) => { setPage(next); setDrawer(false); window.scrollTo({ top: 0, behavior: "smooth" }); };

  if (page === "landing") return <Landing navigate={navigate} />;

  return (
    <div className="app-shell">
      <Sidebar page={page} navigate={navigate} open={drawer} close={() => setDrawer(false)} />
      <div className="app-main">
        <Topbar openMenu={() => setDrawer(true)} navigate={navigate} />
        <main className="page-content">
          {page === "overview" && <Overview navigate={navigate} />}
          {page === "report" && <ReportFlow category={reportCategory} setCategory={setReportCategory} submitted={submitted} setSubmitted={setSubmitted} navigate={navigate} />}
          {page === "matches" && <Matches navigate={navigate} />}
          {page === "journey" && <Journey navigate={navigate} />}
          {page === "patterns" && <Patterns navigate={navigate} />}
          {page === "safety" && <Safety initialCategory={reportCategory} />}
          {page === "trends" && <Trends />}
          {page === "reports" && <MyReports navigate={navigate} submitted={submitted} />}
          {page === "settings" && <Settings navigate={navigate} />}
          {page === "admin" && <Admin />}
        </main>
      </div>
    </div>
  );
}

function Landing({ navigate }: { navigate: (page: Page) => void }) {
  return <div className="landing">
    <header className="landing-nav">
      <Brand dark />
      <nav className="landing-links" aria-label="Public navigation">
        <button onClick={() => navigate("patterns")}>Pattern library</button>
        <button onClick={() => navigate("safety")}>Safety center</button>
        <button onClick={() => navigate("overview")}>Demo dashboard</button>
      </nav>
      <Button onClick={() => navigate("report")} icon="arrow">Report an incident</Button>
    </header>
    <section className="hero">
      <div className="hero-glow" />
      <div className="eyebrow light"><span className="pulse-dot" /> Fraud awareness & pattern analysis</div>
      <h1>Recognize the Pattern.<br /><span>Stop the Next Fraud.</span></h1>
      <p>Learn from reported fraud experiences, discover recurring scam patterns, and find practical steps to protect yourself.</p>
      <div className="hero-actions">
        <Button onClick={() => navigate("report")} icon="arrow">Report an Incident</Button>
        <Button onClick={() => navigate("patterns")} variant="secondary">Explore Fraud Patterns</Button>
        <Button onClick={() => navigate("safety")} variant="ghost">Check a Suspicious Situation</Button>
      </div>
      <div className="trust-row"><span><Icon name="lock" size={16} /> Anonymous reporting</span><span><Icon name="shield" size={16} /> Privacy screened</span><span><Icon name="nodes" size={16} /> Attribute-based matching</span></div>
      <div className="hero-preview">
        <div className="preview-head"><span>Pattern signal overview</span><span className="sample-pill">Demonstration data</span></div>
        <div className="preview-grid">
          <div className="signal-card"><div className="signal-icon cyan"><Icon name="chart" /></div><div><small>Emerging pattern</small><strong>Initial profit investment scams</strong><p>Frequently includes blocked withdrawals</p></div><span className="trend">+18%</span></div>
          <div className="signal-card"><div className="signal-icon blue"><Icon name="link" /></div><div><small>Common method</small><strong>Payment links in messages</strong><p>Reported across 3 platforms</p></div><span className="risk">High signal</span></div>
          <div className="mini-journey"><span className="journey-label">Typical reported journey</span><div className="journey-track">{["Contact", "Trust", "Payment", "Blocked"].map((step, i) => <div key={step} className="journey-node"><b>{i + 1}</b><span>{step}</span></div>)}</div></div>
        </div>
      </div>
    </section>
    <section className="landing-section">
      <div className="section-heading"><div><span className="eyebrow">Pattern library</span><h2>Fraud can take many forms</h2></div><button className="text-link" onClick={() => navigate("patterns")}>Explore all patterns <Icon name="arrow" size={16} /></button></div>
      <div className="category-strip">{categories.slice(0, 6).map(c => <button key={c.name} className="public-category" onClick={() => navigate("patterns")}><span><Icon name={c.icon} /></span><strong>{c.name}</strong><small>{c.count}</small><Icon name="chevron" size={16} /></button>)}</div>
    </section>
    <section className="how-section">
      <div className="center-heading"><span className="eyebrow">How it works</span><h2>From experience to action</h2><p>FraudLens transforms privacy-screened, user-reported details into practical pattern insights.</p></div>
      <div className="steps-grid">{[
        ["01", "Report", "Share what happened using a guided form. Never include passwords, OTPs, or sensitive evidence.", "file"],
        ["02", "Match", "Compare reported attributes and sequence patterns with similar anonymous experiences.", "match"],
        ["03", "Protect", "Get situation-specific guidance, warning signs, and trusted reporting channels.", "shield"],
      ].map(([n, title, text, icon]) => <div className="how-card" key={title}><span className="step-number">{n}</span><div className="how-icon"><Icon name={icon as IconName} /></div><h3>{title}</h3><p>{text}</p></div>)}</div>
    </section>
    <section className="privacy-banner"><div className="privacy-icon"><Icon name="lock" size={26} /></div><div><h3>Your story can help without exposing your identity.</h3><p>Anonymous reporting is available. Public summaries are privacy-screened and never include contact details, account numbers, passwords, or intimate material.</p></div><Button variant="secondary" onClick={() => navigate("report")}>Review privacy controls</Button></section>
    <footer><Brand /><p>FraudLens analyzes user-reported attributes for awareness. It does not independently verify allegations or determine guilt.</p><span>Interactive prototype · Fictional sample data</span></footer>
  </div>;
}

function Brand({ dark = false }: { dark?: boolean }) {
  return <button className={`brand ${dark ? "brand-dark" : ""}`} onClick={() => window.location.reload()}><span><Icon name="shield" size={22} /></span><div><strong>FraudLens</strong><small>Pattern intelligence</small></div></button>;
}

function Sidebar({ page, navigate, open, close }: { page: Page; navigate: (p: Page) => void; open: boolean; close: () => void }) {
  return <><div className={`sidebar-backdrop ${open ? "show" : ""}`} onClick={close} /><aside className={`sidebar ${open ? "open" : ""}`}><Brand /><div className="nav-section"><span className="nav-label">Workspace</span>{nav.slice(0, 6).map(item => <button key={item.id} className={page === item.id ? "active" : ""} onClick={() => navigate(item.id)}><Icon name={item.icon} /><span>{item.label}</span>{item.id === "matches" && <b>3</b>}</button>)}</div><div className="nav-section nav-bottom"><span className="nav-label">Account</span>{nav.slice(6).map(item => <button key={item.id} className={page === item.id ? "active" : ""} onClick={() => navigate(item.id)}><Icon name={item.icon} /><span>{item.label}</span></button>)}</div><div className="sidebar-notice"><Icon name="shield" /><div><strong>Prototype environment</strong><p>All records are fictional demonstration data.</p></div></div></aside></>;
}

function Topbar({ openMenu, navigate }: { openMenu: () => void; navigate: (p: Page) => void }) {
  return <header className="topbar"><button className="mobile-menu" onClick={openMenu} aria-label="Open menu"><Icon name="menu" /></button><div className="global-search"><Icon name="search" size={18} /><input aria-label="Global search" placeholder="Search patterns, reports, or safety guidance..." /><kbd>⌘ K</kbd></div><div className="top-actions"><button className="icon-btn" aria-label="Notifications"><Icon name="bell" /><i /></button><button className="profile" onClick={() => navigate("settings")}><span>AK</span><div><strong>Arjun K.</strong><small>Demo account</small></div><Icon name="chevron" size={14} /></button></div></header>;
}

function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description: string; actions?: ReactNode }) {
  return <div className="page-header"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1><p>{description}</p></div>{actions && <div className="header-actions">{actions}</div>}</div>;
}

function DemoNotice() {
  return <div className="demo-notice"><Icon name="info" size={17} /><span><strong>Demonstration environment.</strong> All incidents and statistics shown are fictional sample data and do not represent national fraud statistics.</span></div>;
}

function Overview({ navigate }: { navigate: (p: Page) => void }) {
  return <><PageHeader eyebrow="Good morning, Arjun" title="Fraud intelligence overview" description="Monitor user-reported patterns and identify recurring warning signs." actions={<Button onClick={() => navigate("report")} icon="plus">Report an incident</Button>} /><DemoNotice />
    <div className="stat-grid">{[
      ["Total reported incidents", "1,247", "+12.4%", "file"],
      ["Financial fraud reports", "684", "54.8% of sample", "wallet"],
      ["Similar patterns identified", "36", "5 emerging", "nodes"],
      ["Reports this month", "128", "+8.2%", "chart"],
    ].map(([label, value, delta, icon]) => <div className="stat-card" key={label}><div className="stat-top"><span>{label}<small>Sample data</small></span><i><Icon name={icon as IconName} /></i></div><strong>{value}</strong><p><b>{delta}</b> vs previous sample period</p></div>)}</div>
    <div className="dashboard-grid">
      <section className="panel chart-panel"><PanelHead title="Report trends over time" subtitle="Monthly fictional report volume" action="Last 6 months" /><LineChart /></section>
      <section className="panel"><PanelHead title="Reports by category" subtitle="Share of sample reports" action="All categories" /><DonutChart /></section>
      <section className="panel"><PanelHead title="Common reported methods" subtitle="Frequency in sample incidents" /><Bars /></section>
      <section className="panel recent-panel"><PanelHead title="Recently reported patterns" subtitle="Privacy-screened sample summaries" action="View all" />{incidents.map((item, i) => <button className="recent-row" key={item.id} onClick={() => navigate("journey")}><span className={`severity severity-${i}`}>{i === 0 ? "Emerging" : i === 1 ? "Frequent" : "Monitor"}</span><div><strong>{i === 0 ? "Initial returns used to build investment trust" : i === 1 ? "Payment links shared through messaging apps" : "Video-call threats followed by money demands"}</strong><small>{item.platform} · {16 - i * 3} matching sample reports</small></div><Icon name="chevron" size={17} /></button>)}</section>
    </div>
    <section className="panel emerging"><PanelHead title="Emerging patterns" subtitle="Signals generated from recurring reported attributes" action="Sample analysis" /><div className="emerging-grid">{[
      ["Investment scams involving initial profits", "A small apparent return is shown before larger deposits are encouraged.", "18 reports", "chart"],
      ["Fake payment links in messaging platforms", "Urgency and account verification are used to prompt link clicks.", "14 reports", "link"],
      ["Video-call threats and repeated demands", "Alleged recordings are used to pressure targets into multiple payments.", "11 reports", "phone"],
    ].map(([title, text, count, icon]) => <article key={title}><i><Icon name={icon as IconName} /></i><div><h3>{title}</h3><p>{text}</p><span>{count} in the sample set</span></div></article>)}</div><p className="analysis-note"><Icon name="info" size={15} /> Pattern matches indicate similar reported characteristics. They do not verify an allegation or prove wrongdoing.</p></section>
  </>;
}

function PanelHead({ title, subtitle, action }: { title: string; subtitle: string; action?: string }) {
  return <div className="panel-head"><div><h2>{title}</h2><p>{subtitle}</p></div>{action && <button>{action}<Icon name="chevron" size={14} /></button>}</div>;
}

function LineChart() {
  return <div className="line-chart"><div className="y-labels"><span>300</span><span>200</span><span>100</span><span>0</span></div><svg viewBox="0 0 620 210" preserveAspectRatio="none"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--cyan)" stopOpacity=".28" /><stop offset="1" stopColor="var(--cyan)" stopOpacity="0" /></linearGradient></defs><path className="grid-lines" d="M0 10H620M0 70H620M0 130H620M0 190H620" /><path className="area" d="M0 160 C60 145 85 150 124 132 S210 82 248 105 S330 120 372 78 S450 54 496 66 S570 25 620 36 V210H0Z" /><path className="line" d="M0 160 C60 145 85 150 124 132 S210 82 248 105 S330 120 372 78 S450 54 496 66 S570 25 620 36" /><g>{[[0,160],[124,132],[248,105],[372,78],[496,66],[620,36]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="4" />)}</g></svg><div className="x-labels">{["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"].map(m => <span key={m}>{m}</span>)}</div></div>;
}

function DonutChart() {
  return <div className="donut-wrap"><div className="donut"><div><strong>1,247</strong><span>Total sample</span></div></div><div className="legend">{[["Payment / UPI","28%","blue"],["Investment","22%","cyan"],["Phishing","18%","purple"],["Shopping","14%","gold"],["Other","18%","gray"]].map(([l,v,c]) => <div key={l}><i className={c} /><span>{l}</span><b>{v}</b></div>)}</div></div>;
}

function Bars() {
  return <div className="bars">{[["Urgent payment request",86],["Unknown messaging contact",74],["Suspicious external link",62],["Blocked withdrawal",53],["Impersonation",41]].map(([label, value]) => <div className="bar-row" key={label as string}><div><span>{label}</span><b>{value}</b></div><i><em style={{ width: `${value}%` }} /></i></div>)}</div>;
}

function ReportFlow({ category, setCategory, submitted, setSubmitted, navigate }: { category: string; setCategory: (s: string) => void; submitted: boolean; setSubmitted: (s: boolean) => void; navigate: (p: Page) => void }) {
  const [step, setStep] = useState(submitted ? 4 : 1);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const next = () => {
    if (step === 2 && !title.trim()) { setError("Add a short incident title to continue."); return; }
    setError(""); setStep(Math.min(4, step + 1));
  };
  const submit = () => { setSubmitted(true); setStep(4); };
  if (step === 4) return <Confirmation navigate={navigate} />;
  return <><PageHeader eyebrow="Guided reporting" title="Report an incident" description="Share only what you are comfortable with. Your responses stay in this prototype." /><div className="report-layout"><aside className="stepper">{["Choose category","Describe incident","Privacy settings","Confirmation"].map((label, i) => <div className={`${step === i + 1 ? "current" : ""} ${step > i + 1 ? "done" : ""}`} key={label}><span>{step > i + 1 ? <Icon name="check" size={15} /> : i + 1}</span><div><strong>{label}</strong><small>{i === 0 ? "Select the closest type" : i === 1 ? "Tell us what happened" : i === 2 ? "Control what is shared" : "Review next steps"}</small></div></div>)}<div className="safe-note"><Icon name="lock" /><strong>Protect your privacy</strong><p>Never enter passwords, OTPs, full account details, or intimate images.</p></div></aside>
    <section className="form-card">
      {step === 1 && <><div className="form-head"><span>Step 1 of 4</span><h2>What kind of incident was this?</h2><p>Choose the closest category. You can add context in the next step.</p></div><div className="category-grid">{categories.map(c => <button key={c.name} className={category === c.name ? "selected" : ""} onClick={() => setCategory(c.name)}><i><Icon name={c.icon} /></i><span><strong>{c.name}</strong><small>{c.name === "Investment Scam" ? "Trading, crypto, or returns" : c.name === "UPI or Payment Fraud" ? "Payment request or transfer" : c.name === "Phishing or Malicious Link" ? "Fake site or credential request" : "Reported online incident"}</small></span><b>{category === c.name && <Icon name="check" size={15} />}</b></button>)}</div></>}
      {step === 2 && <IncidentDetails category={category} title={title} setTitle={setTitle} error={error} />}
      {step === 3 && <PrivacySettings />}
      <div className="form-footer">{step > 1 ? <Button variant="secondary" onClick={() => setStep(step - 1)}>Back</Button> : <span />}<div><small>Your progress is saved in this session</small><Button onClick={step === 3 ? submit : next} icon="arrow">{step === 3 ? "Submit sample report" : "Continue"}</Button></div></div>
    </section></div></>;
}

function Field({ label, children, hint, error }: { label: string; children: ReactNode; hint?: string; error?: string }) {
  return <label className={`field ${error ? "field-error" : ""}`}><span>{label}</span>{children}{hint && <small>{hint}</small>}{error && <small>{error}</small>}</label>;
}

function IncidentDetails({ category, title, setTitle, error }: { category: string; title: string; setTitle: (s: string) => void; error: string }) {
  return <><div className="form-head"><span>Step 2 of 4 · {category}</span><h2>Tell us what happened</h2><p>Focus on the sequence of events. Avoid names, account details, or other sensitive information.</p></div><div className="form-grid">
    <Field label="Incident title" error={error}><input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Trading offer with blocked withdrawal" /></Field>
    <Field label="Approximate date"><input type="date" defaultValue="2025-03-08" /></Field>
    <Field label="Platform used"><select defaultValue="WhatsApp"><option>WhatsApp</option><option>Telegram</option><option>Instagram</option><option>Website</option><option>Other</option></select></Field>
    <Field label="Approximate financial loss (optional)" hint="Do not enter bank or transaction details"><input placeholder="e.g. ₹20,000" /></Field>
    <Field label="How did the incident start?"><textarea placeholder="Describe the first contact, message, link, or offer..." /></Field>
    <Field label="What happened next?"><textarea placeholder="Describe the main sequence of events..." /></Field>
    <Field label="How did the incident end?"><textarea placeholder="For example: contact stopped, withdrawal was blocked..." /></Field>
    <Field label="Actions already taken (optional)"><textarea placeholder="For example: contacted the bank or reported the account..." /></Field>
  </div><div className="conditional"><div className="conditional-head"><Icon name="nodes" /><div><strong>Questions for {category}</strong><p>These attributes help find similar reported journeys.</p></div></div>{category.includes("Investment") ? <CheckQuestions items={["Were initial returns or profits shown?","Was additional investment requested?","Was a withdrawal delayed or blocked?"]} /> : category.includes("Phishing") ? <CheckQuestions items={["Did you click a link?","Were credentials entered?","Was a payment made?"]} /> : category.includes("Sextortion") ? <CheckQuestions items={["Was a recording or screenshot threatened?","Was money demanded?","Did threats continue after first contact?"]} /> : <CheckQuestions items={["Was urgency or pressure used?","Did the contact request money?","Did the contact stop responding?"]} />}</div></>;
}

function CheckQuestions({ items }: { items: string[] }) {
  return <div className="check-questions">{items.map((item, i) => <div key={item}><span>{item}</span><label><input type="radio" name={`q-${i}`} defaultChecked={i < 2} /> Yes</label><label><input type="radio" name={`q-${i}`} /> No</label><label><input type="radio" name={`q-${i}`} /> Unsure</label></div>)}</div>;
}

function PrivacySettings() {
  const [anonymous, setAnonymous] = useState(true);
  const [consent, setConsent] = useState(true);
  return <><div className="form-head"><span>Step 3 of 4</span><h2>Choose your privacy settings</h2><p>You control whether a privacy-screened summary can help others recognize similar patterns.</p></div><div className="warning-box"><Icon name="alert" /><div><strong>Before you submit</strong><p>Do not include passwords, OTPs, full bank account or card details, addresses, government ID numbers, or intimate media. This prototype stores state in this browser session only.</p></div></div><div className="privacy-options">
    <button className={anonymous ? "on" : ""} onClick={() => setAnonymous(!anonymous)}><i><Icon name="user" /></i><div><strong>Report anonymously</strong><p>Your display name will not appear with this sample report.</p></div><span>{anonymous ? "On" : "Off"}</span></button>
    <button className={consent ? "on" : ""} onClick={() => setConsent(!consent)}><i><Icon name="eye" /></i><div><strong>Share a privacy-screened summary</strong><p>Allows incident attributes—not identifying information—to appear in pattern analysis.</p></div><span>{consent ? "On" : "Off"}</span></button>
  </div><div className="visible-info"><h3>What may be visible in the demo</h3><div><span><Icon name="check" /> Category and approximate date</span><span><Icon name="check" /> General platform and incident stages</span><span><Icon name="check" /> Approximate outcome</span><span><Icon name="check" /> Privacy-screened narrative summary</span></div></div></>;
}

function Confirmation({ navigate }: { navigate: (p: Page) => void }) {
  return <div className="confirmation"><div className="success-mark"><Icon name="check" size={34} /></div><span className="eyebrow">Sample report FL-250318</span><h1>Your incident report has been submitted.</h1><p>This prototype has matched the reported attributes against fictional sample incidents. No information was sent to a real backend.</p><div className="match-callout"><div><Icon name="match" size={26} /></div><span><strong>3 similar incidents found</strong><small>Highest illustrative similarity: 87%</small></span><Button onClick={() => navigate("matches")} icon="arrow">View matches</Button></div><div className="confirmation-actions"><Button variant="secondary" onClick={() => navigate("safety")}>View Safety Recommendations</Button><Button variant="ghost" onClick={() => navigate("overview")}>Return to Dashboard</Button></div><div className="reference-note"><Icon name="lock" /><span>Anonymous tracking reference: <strong>FL-25-X7K9</strong><small>Keep this non-sensitive code if you want to view the sample report later.</small></span></div></div>;
}

function Matches({ navigate }: { navigate: (p: Page) => void }) {
  const [platform, setPlatform] = useState("All platforms");
  const filtered = platform === "All platforms" ? incidents : incidents.filter(i => i.platform === platform);
  return <><PageHeader eyebrow="Attribute-based analysis" title="Similar incidents" description="Compare your reported journey with privacy-screened fictional examples." actions={<Button variant="secondary" onClick={() => navigate("journey")}>View journey map</Button>} /><DemoNotice /><section className="match-summary panel"><div className="score-ring"><strong>87%</strong><span>Illustrative<br />similarity</span></div><div className="summary-main"><span className="tag blue">Investment Scam</span><h2>Your submitted incident</h2><blockquote>“Someone contacted me on WhatsApp about stock trading. They showed initial profits, asked me to invest more money, and then blocked my withdrawal.”</blockquote><div className="attribute-groups"><div><strong>Matching attributes</strong>{["WhatsApp contact","Initial profits","Additional investment","Blocked withdrawal"].map(x => <span key={x}><Icon name="check" size={13} />{x}</span>)}</div><div><strong>Differing attributes</strong><span className="diff">No release fee reported</span><span className="diff">No social advertisement</span></div></div></div><div className="how-score"><Icon name="info" /><strong>How is this calculated?</strong><p>The score compares reported category, platform, sequence, methods, and outcome. It is not a probability that fraud occurred.</p></div></section>
    <div className="filter-bar"><div><Icon name="search" /><input placeholder="Search within similar incidents" /></div><select><option>Investment Scam</option><option>All categories</option></select><select value={platform} onChange={e => setPlatform(e.target.value)}><option>All platforms</option><option>WhatsApp</option><option>Instagram</option><option>Telegram</option></select><select><option>Any outcome</option><option>Financial loss</option><option>No payment made</option></select></div>
    <div className="results-head"><span><strong>{filtered.length} incident matches</strong> · Sorted by reported similarity</span><button>Most similar <Icon name="chevron" size={14} /></button></div>
    <div className="incident-list">{filtered.map((item, index) => <article className="incident-card" key={item.id}><div className="incident-score"><div><strong>{item.score}%</strong><span>similarity</span></div><small>Illustrative only</small></div><div className="incident-content"><div className="incident-meta"><span>{item.id}</span><span className="tag blue">{item.category}</span><span><Icon name="phone" size={13} /> {item.platform}</span></div><p>{item.summary}</p><strong className="stage-label">Reported stages</strong><div className="stage-chips">{item.stages.map((s, i) => <span key={s}><b>{i + 1}</b>{s}</span>)}</div><div className="outcome"><span>Reported outcome</span><strong>{item.outcome}</strong></div></div><Button variant={index === 0 ? "primary" : "secondary"} onClick={() => navigate("journey")}>View incident <Icon name="arrow" size={15} /></Button></article>)}</div>
  </>;
}

const investmentStages = [
  ["Unexpected contact", "An unknown person starts a conversation through a messaging platform.", "Unsolicited financial advice", "31"],
  ["Investment offered", "An exclusive or time-sensitive trading opportunity is presented.", "Pressure and guaranteed returns", "28"],
  ["Initial profits shown", "A dashboard or small payout appears to demonstrate success.", "Returns may only exist on-screen", "22"],
  ["More funds encouraged", "The target is asked to increase their investment to unlock gains.", "Escalating deposit requests", "25"],
  ["Withdrawal blocked", "Access to funds is delayed unless another fee or tax is paid.", "Payment required to release funds", "19"],
  ["Contact stops", "Messages are ignored or the account disappears after payment.", "Sudden loss of communication", "17"],
];

function Journey({ navigate }: { navigate: (p: Page) => void }) {
  const [type, setType] = useState<"investment" | "sextortion">("investment");
  const [selected, setSelected] = useState(2);
  const stages = type === "investment" ? investmentStages : [
    ["Unexpected contact", "An online contact or video call begins without prior context.", "Unfamiliar account or request", "18"],
    ["Recording alleged", "The contact claims a recording or screenshot was captured.", "Unverified claims used as pressure", "16"],
    ["Exposure threatened", "The target is threatened with distribution to contacts.", "Urgency and reputational fear", "15"],
    ["Money demanded", "Payment is requested in exchange for deleting the alleged material.", "Payment does not ensure threats stop", "14"],
    ["Threats continue", "Further demands may follow even after a payment is made.", "Repeated or escalating demands", "11"],
  ];
  return <><PageHeader eyebrow="Signature analysis" title="Fraud journey mapping" description="Explore how reported incidents unfold, stage by stage." actions={<div className="segmented"><button className={type === "investment" ? "active" : ""} onClick={() => { setType("investment"); setSelected(2); }}>Investment scam</button><button className={type === "sextortion" ? "active" : ""} onClick={() => { setType("sextortion"); setSelected(2); }}>Online blackmail</button></div>} /><div className="journey-disclaimer"><Icon name="info" /><p>Incidents can follow different sequences. This map groups similar user-reported attributes and does not verify allegations or prove wrongdoing.</p></div><section className="journey-panel"><div className="journey-title"><span className="tag cyan">{type === "investment" ? "Investment Scam" : "Sextortion / Online Blackmail"}</span><h2>{type === "investment" ? "From first contact to blocked withdrawal" : "From unexpected contact to repeated threats"}</h2><p>Based on fictional sample reports with similar stages</p></div><div className="timeline">{stages.map((stage, i) => <button className={selected === i ? "selected" : ""} key={stage[0]} onClick={() => setSelected(i)}><span className="timeline-number">{i + 1}</span><div className="timeline-card"><span>Stage {i + 1}</span><h3>{stage[0]}</h3><p>{stage[1]}</p><div><Icon name="alert" size={15} /><span><small>Common warning sign</small><strong>{stage[2]}</strong></span></div><footer><span><Icon name="file" size={14} /> {stage[3]} sample reports</span><b>View experiences <Icon name="chevron" size={13} /></b></footer></div></button>)}</div></section><section className="stage-examples panel"><PanelHead title={`Reported experiences: ${stages[selected][0]}`} subtitle={`${stages[selected][3]} fictional examples contain this stage`} action="Selected stage" /><div className="example-grid">{incidents.slice(0, 3).map((i, x) => <button key={i.id} onClick={() => navigate("matches")}><span>{i.id}</span><p>{x === 0 ? "“The dashboard showed a small profit after my first deposit, so I believed it was working.”" : x === 1 ? "“They said the withdrawal review required another payment before funds could be released.”" : "“The contact stopped replying when I asked for official registration details.”"}</p><b>Read privacy-screened summary <Icon name="arrow" size={14} /></b></button>)}</div></section></>;
}

function Patterns({ navigate }: { navigate: (p: Page) => void }) {
  const [query, setQuery] = useState("");
  const patterns = [
    ["Initial-profit investment loop","Investment Scam","A small apparent return builds trust before larger deposits and withdrawal barriers.","Initial returns","Blocked withdrawal","chart"],
    ["Urgent account verification link","Phishing","Messages create urgency and direct people to a lookalike login or payment page.","Urgency","External link","link"],
    ["Remote job task deposits","Job Scam","Simple paid tasks lead to requests for deposits to unlock higher-value assignments.","Easy earnings","Advance fee","briefcase"],
    ["Marketplace seller payment request","Online Shopping Fraud","A buyer or seller moves payment outside the marketplace protection flow.","Off-platform contact","Payment link","shopping"],
    ["Video-call exposure threat","Online Blackmail","An alleged recording is used to demand immediate and repeated payments.","Threats","Repeated demand","phone"],
    ["Payment app collect request","UPI or Payment Fraud","A collect request is described as a way to receive a refund or prize.","Collect request","False refund","wallet"],
  ];
  const shown = patterns.filter(p => p.join(" ").toLowerCase().includes(query.toLowerCase()));
  return <><PageHeader eyebrow="Pattern library" title="Explore fraud patterns" description="Learn recurring techniques, warning signs, and protective actions from fictional examples." /><div className="library-search"><Icon name="search" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by technique, platform, or warning sign..." /><Button>Search patterns</Button></div><div className="filter-chips">{["All patterns","Financial","Social engineering","Account access","Online blackmail"].map((x,i) => <button className={i === 0 ? "active" : ""} key={x}>{x}</button>)}</div><div className="pattern-layout"><div className="pattern-list">{shown.map((p,i) => <article className="pattern-card" key={p[0]}><div className="pattern-icon"><Icon name={p[5] as IconName} /></div><div><span className="tag blue">{p[1]}</span><h2>{p[0]}</h2><p>{p[2]}</p><div className="warning-tags"><span><Icon name="alert" size={13} />{p[3]}</span><span><Icon name="alert" size={13} />{p[4]}</span></div><footer><span>{28-i*3} related sample incidents</span><Button variant="secondary" onClick={() => navigate(i === 0 ? "journey" : "safety")}>Explore pattern <Icon name="arrow" size={14} /></Button></footer></div></article>)}{shown.length === 0 && <div className="empty-state"><Icon name="search" size={28} /><h3>No patterns found</h3><p>Try a broader technique or category.</p></div>}</div><aside className="library-aside"><h3>Common warning signs</h3>{["Guaranteed or unusually high returns","Pressure to act or pay immediately","Requests to move off a trusted platform","Payment required to release funds","Unexpected links or account verification"].map((x,i) => <div key={x}><span>{String(i+1).padStart(2,"0")}</span><p>{x}</p></div>)}<Button variant="secondary" onClick={() => navigate("safety")}>Open Safety Center</Button></aside></div></>;
}

function Safety({ initialCategory }: { initialCategory: string }) {
  const [category, setCategory] = useState(initialCategory);
  const blackmail = category.includes("Sextortion");
  const steps = blackmail ? [
    ["Do not send money under pressure","A payment does not guarantee that threats or demands will stop."],
    ["Preserve relevant records","Keep messages, usernames, profile links, and threat details without sharing intimate media."],
    ["Secure your accounts","Change compromised passwords, enable two-factor authentication, and review privacy settings."],
    ["Report and seek support","Report abusive accounts to the platform and consider contacting appropriate authorities."],
  ] : [
    ["Contact your bank or payment provider","Ask whether the payment can be paused, recalled, or flagged. Use official contact channels."],
    ["Preserve relevant records","Keep transaction IDs, dates, messages, profile links, and screenshots that do not expose credentials."],
    ["Secure affected accounts","Change passwords from a trusted device and enable two-factor authentication where available."],
    ["Report through official channels","In India, consider helpline 1930 or the National Cyber Crime Reporting Portal."],
  ];
  return <><PageHeader eyebrow="Actionable guidance" title="What should I do now?" description="Choose your situation for practical, category-specific next steps." /><section className="safety-hero"><div><Icon name="life" size={28} /></div><span><strong>If you are in immediate danger</strong><p>Prioritize your physical safety and contact local emergency services or a trusted person. FraudLens provides general guidance, not emergency response.</p></span></section><div className="situation-picker"><label>Choose your situation</label><div>{categories.slice(0,7).map(c => <button className={category === c.name ? "active" : ""} onClick={() => setCategory(c.name)} key={c.name}><Icon name={c.icon} />{c.name}</button>)}</div></div><div className="safety-layout"><section className="action-plan"><div className="action-head"><span className="tag cyan">{category}</span><h2>Recommended actions</h2><p>Start with the first step you can safely complete.</p></div>{steps.map((s,i) => <article key={s[0]}><span>{i+1}</span><div><h3>{s[0]}</h3><p>{s[1]}</p>{i === 0 && !blackmail && <small>Have your transaction reference and approximate time ready—never share an OTP.</small>}</div><Icon name="check" /></article>)}</section><aside className="official-channels"><span className="eyebrow">Official reporting channels</span><h2>India resources</h2><p>These channels are separate from FraudLens. Verify official URLs and numbers before sharing information.</p><div className="channel primary"><Icon name="phone" /><span><small>Financial cyber fraud helpline</small><strong>1930</strong><p>Consider calling promptly for recent financial fraud.</p></span></div><div className="channel"><Icon name="shield" /><span><small>Online reporting</small><strong>National Cyber Crime Reporting Portal</strong><p>cybercrime.gov.in</p></span></div><div className="channel"><Icon name="user" /><span><small>Platform action</small><strong>Report the abusive account</strong><p>Use the platform’s official in-app reporting flow.</p></span></div><div className="official-note"><Icon name="info" /><p>General safety guidance is not legal advice and does not replace instructions from banks or public authorities.</p></div></aside></div></>;
}

function Trends() {
  const [range, setRange] = useState("6 months");
  return <><PageHeader eyebrow="Sample analytics" title="Fraud trends & analytics" description="Explore patterns in fictional demonstration records—not all fraud occurring in India." actions={<select className="header-select" value={range} onChange={e => setRange(e.target.value)}><option>Last 6 months</option><option>Last 12 months</option><option>This month</option></select>} /><DemoNotice /><div className="analytics-top"><section className="panel"><PanelHead title="Reports by fraud category" subtitle="Fictional distribution" action={range} /><div className="category-bars">{[["Payment / UPI",284,100],["Investment scams",221,78],["Phishing links",186,65],["Online shopping",143,50],["Job scams",112,39],["Online blackmail",76,27]].map(([l,n,w],i) => <div key={l as string}><span><i>{i+1}</i>{l}</span><em><b style={{width:`${w}%`}} /></em><strong>{n}</strong></div>)}</div></section><section className="panel"><PanelHead title="Platform distribution" subtitle="Platform named in sample reports" /><div className="platform-grid">{[["WhatsApp","34%"],["Telegram","21%"],["Instagram","17%"],["Websites","16%"],["Other","12%"]].map(([x,n],i)=><div key={x}><span className={`platform-dot dot-${i}`} /><p>{x}</p><strong>{n}</strong></div>)}</div><div className="stacked-bar"><i /><i /><i /><i /><i /></div></section></div><section className="panel trend-large"><PanelHead title="Monthly report trends" subtitle="Fictional sample volume by selected categories" action="All categories" /><div className="chart-legend"><span><i />Financial fraud</span><span><i />Social engineering</span><span><i />Other incidents</span></div><LineChart /></section><div className="analytics-bottom"><section className="panel"><PanelHead title="Frequently reported stages" subtitle="Occurrences across sample journeys" /><Bars /></section><section className="panel"><PanelHead title="Common reported outcomes" subtitle="Sample records may include multiple outcomes" /><div className="outcome-list">{[["Financial loss reported","46%"],["Account secured","27%"],["Reported to provider","22%"],["Contact stopped","18%"],["No payment made","14%"]].map(([x,n])=><div key={x}><span><Icon name="check" size={14} />{x}</span><strong>{n}</strong></div>)}</div></section></div></>;
}

function MyReports({ navigate, submitted }: { navigate: (p: Page) => void; submitted: boolean }) {
  const records = useMemo(() => [
    ...(submitted ? [{id:"FL-250318",date:"Today",cat:"Investment Scam",status:"Pattern analysis ready",matches:"3"}] : []),
    {id:"FL-240821",date:"21 Aug 2024",cat:"Phishing or Malicious Link",status:"Privacy screened",matches:"6"},
    {id:"FL-240217",date:"17 Feb 2024",cat:"Online Shopping Fraud",status:"Analysis ready",matches:"4"},
  ], [submitted]);
  return <><PageHeader eyebrow="Private workspace" title="My reports" description="Review your sample report history, matches, and available safety guidance." actions={<Button onClick={() => navigate("report")} icon="plus">New report</Button>} /><div className="account-banner"><div className="avatar-large">AK</div><div><strong>Arjun K.</strong><span>Demo account · {records.length} sample reports</span></div><div><Icon name="lock" /><span><strong>Private area</strong><small>Only visible in this prototype session</small></span></div></div><section className="panel reports-table"><div className="table-head"><span>Report</span><span>Submitted</span><span>Status</span><span>Matches</span><span>Actions</span></div>{records.map((r,i)=><div className="table-row" key={r.id}><span><b>{r.id}</b><small>{r.cat}</small></span><span>{r.date}</span><span><i className={i === 0 && submitted ? "ready" : ""} />{r.status}</span><span><b>{r.matches}</b> similar incidents</span><span><button onClick={() => navigate("matches")}>View report</button><button aria-label="More actions">•••</button></span></div>)}</section><div className="report-policy"><Icon name="info" /><div><strong>About report controls</strong><p>In a production service, requests to view or delete a report would follow the platform’s documented data-handling policy. This prototype does not connect to a database.</p></div><Button variant="secondary">Review data policy</Button></div></>;
}

function Settings({ navigate }: { navigate: (p: Page) => void }) {
  return <><PageHeader eyebrow="Account" title="Settings" description="Manage demo preferences and prototype access." /><div className="settings-grid"><section className="panel settings-panel"><h2>Profile preferences</h2><Field label="Display name"><input defaultValue="Arjun K." /></Field><Field label="Email notifications"><select><option>Important safety updates only</option><option>All updates</option><option>None</option></select></Field><Button>Save preferences</Button></section><section className="panel settings-panel"><h2>Privacy & data</h2><p>Review how sample report state is represented in this local prototype.</p><button className="settings-link"><span><Icon name="lock" /><b>Privacy controls</b></span><Icon name="chevron" /></button><button className="settings-link"><span><Icon name="file" /><b>Report data policy</b></span><Icon name="chevron" /></button><button className="settings-link" onClick={() => navigate("admin")}><span><Icon name="shield" /><b>Open admin demo</b></span><Icon name="chevron" /></button></section></div></>;
}

function Admin() {
  return <><PageHeader eyebrow="Moderation workspace" title="Report review queue" description="Screen fictional incoming reports before any sample summary becomes visible." actions={<span className="admin-badge"><Icon name="shield" /> Moderator view</span>} /><div className="admin-stats">{[["Awaiting review","18"],["Possible duplicates","5"],["PII redaction needed","3"],["Cleared for sample use","42"]].map(([x,n])=><div key={x}><span>{x}</span><strong>{n}</strong></div>)}</div><section className="panel reports-table admin-table"><div className="table-head"><span>Report</span><span>Automated indicators</span><span>Redaction status</span><span>Public visibility</span><span>Review</span></div>{[
    ["FL-Q0182","Investment Scam","Possible duplicate · 86%","Screened","Hidden"],
    ["FL-Q0181","Online Blackmail","Sensitive text detected","Review needed","Hidden"],
    ["FL-Q0180","Phishing","No duplicate signal","Screened","Pending"],
  ].map((r,i)=><div className="table-row" key={r[0]}><span><b>{r[0]}</b><small>{r[1]}</small></span><span><span className={i===1?"flag danger":"flag"}>{r[2]}</span></span><span><i className={i===1?"warn":"ready"} />{r[3]}</span><span>{r[4]}</span><span><Button variant="secondary">Review</Button></span></div>)}</section><div className="admin-note"><Icon name="alert" /><p>Reports are user-submitted and unverified. Moderation controls privacy and sample visibility; it does not determine whether an allegation is true or whether a person is guilty.</p></div></>;
}

export default App;
