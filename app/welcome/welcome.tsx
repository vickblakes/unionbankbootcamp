import { useMemo } from "react";
import { useSearchParams } from "react-router";

// ---- Edit this data for your cohort ----
const VERSION = "v2";
const COHORT = { name: "2026 cohort 2", location: "Lagos Training Centre" };
const CURRENT_WEEK = 2;
const MODULES: string[] = [
  "Project Management",
  "Cloud Computing",
  "Communication skills",
  "Programming fundamentals",
  "Networking",
  "Windows OS and Virtualization",
  "Agile and Scrum",
];

type Trainee = {
  id: number;
  name: string;
  track: string;
  done: number; // modules completed
  att: number; // attendance %
  last: string;
  when: "Today" | "Yesterday" | "2 days ago" | "3 days ago";
};

const TRAINEES: Trainee[] = [
  { id: 1, name: "Olatunji Victor", track: "Retail Banking", done: 5, att: 100, last: "Submitted Credit basics quiz", when: "Today" },
  { id: 2, name: "Ekezie Chukwuemeka", track: "Digital Banking", done: 6, att: 100, last: "Led the digital channels workshop", when: "Today" },
  { id: 3, name: "Adebisi Muhammed Adeniyi", track: "Data Analyst", done: 4, att: 98, last: "Completed KYC and compliance module", when: "Yesterday" },
  { id: 4, name: "Igbojianya Oscar", track: "Credit and Risk", done: 3, att: 100, last: "Attended customer service role-play", when: "2 days ago" },
  { id: 5, name: "Ismail Abdulsalam", track: "Retail Banking", done: 5, att: 100, last: "Scored 92% on account operations test", when: "Yesterday" },
  { id: 6, name: "Popoola Bisola", track: "Credit and Risk", done: 4, att: 100, last: "Submitted loan case study", when: "Today" }, 
];
// -----------------------------------------

type SortKey = "name" | "prog" | "att";

const ALL = "All tracks";
const RECENCY: Record<Trainee["when"], number> = { Today: 0, Yesterday: 1, "2 days ago": 2, "3 days ago": 3 };
const SORTERS: Record<SortKey, (a: Trainee, b: Trainee) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  prog: (a, b) => b.done - a.done,
  att: (a, b) => b.att - a.att,
};

const pctOf = (t: Trainee) => Math.round((t.done / MODULES.length) * 100);
const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

function WeekTimeline() {
  return (
    <div
      className="ub-track"
      aria-label="Bootcamp weeks"
      style={{ gridTemplateColumns: `repeat(${MODULES.length}, minmax(112px, 1fr))` }}
    >
      {MODULES.map((m, i) => {
        const w = i + 1;
        const cls = w < CURRENT_WEEK ? "done" : w === CURRENT_WEEK ? "now" : "";
        return (
          <div key={m} className={`ub-wk ${cls}`}>
            <strong>Week {w}</strong>
            {m}
          </div>
        );
      })}
    </div>
  );
}

function Stats() {
  const n = TRAINEES.length;
  const avgP = Math.round(TRAINEES.reduce((a, t) => a + pctOf(t), 0) / n);
  const avgA = Math.round(TRAINEES.reduce((a, t) => a + t.att, 0) / n);
  const risk = TRAINEES.filter((t) => t.att < 80).length;
  const items: [string | number, string][] = [
    [n, "Trainees enrolled"],
    [`Week ${CURRENT_WEEK} of ${MODULES.length}`, "Current stage"],
    [`${avgP}%`, "Average progress"],
    [`${avgA}%`, "Average attendance"],
    [risk, "Below 80% attendance"],
  ];
  return (
    <div className="ub-stats">
      {items.map(([value, label]) => (
        <div className="ub-stat" key={label}>
          <b>{value}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

function TraineeRow({ t, open, onToggle }: { t: Trainee; open: boolean; onToggle: () => void }) {
  const p = pctOf(t);
  return (
    <div className={`ub-row ${open ? "open" : ""}`}>
      <button className="ub-head" aria-expanded={open} onClick={onToggle}>
        <span className="ub-av">{initials(t.name)}</span>
        <span className="ub-nm">
          <b>{t.name}</b>
          <small>
            {t.when}
            {t.att < 80 && <em className="ub-risk">At risk</em>}
          </small>
        </span>
        <span className="ub-tk">{t.track}</span>
        <span className={`ub-att ${t.att < 80 ? "low" : ""}`}>{t.att}%</span>
        <span className="ub-prog">
          <div className="ub-bar"><i style={{ width: `${p}%` }} /></div>
          <div className="ub-pct">{p}% · {t.done} of {MODULES.length} modules</div>
        </span>
        <span className="ub-chev" aria-hidden="true">›</span>
      </button>
      {open && (
        <div className="ub-detail">
          <div>
            <h3>Modules</h3>
            <ul>
              {MODULES.map((m, k) => (
                <li key={m} className={k < t.done ? "y" : "n"}>{m}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Latest activity</h3>
            <ul><li className="y">{t.last} ({t.when.toLowerCase()})</li></ul>
            <h3 style={{ marginTop: 14 }}>Track</h3>
            <ul><li>{t.track}</li></ul>
          </div>
        </div>
      )}
    </div>
  );
}

function Roster() {
  // Filters and the open trainee live in the URL, e.g. ?q=ada&track=Compliance&sort=att&open=3
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const track = params.get("track") ?? ALL;
  const sortParam = params.get("sort") as SortKey | null;
  const sort: SortKey = sortParam && sortParam in SORTERS ? sortParam : "name";
  const openId = Number(params.get("open")) || null;

  const tracks = useMemo(() => [ALL, ...Array.from(new Set(TRAINEES.map((t) => t.track)))], []);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return TRAINEES
      .filter((t) => t.name.toLowerCase().includes(term) && (track === ALL || t.track === track))
      .sort(SORTERS[sort]);
  }, [q, track, sort]);

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (!value || value === ALL || (key === "sort" && value === "name")) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <section id="roster" aria-labelledby="ub-s2">
      <h2 id="ub-s2">Trainees</h2>
      <p className="ub-sub">Select a trainee to see completed modules and recent activity.</p>
      <div className="ub-tools">
        <input type="search" placeholder="Search by name" aria-label="Search trainees"
               value={q} onChange={(e) => update("q", e.target.value)} />
        <select aria-label="Filter by track" value={track} onChange={(e) => update("track", e.target.value)}>
          {tracks.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select aria-label="Sort trainees" value={sort} onChange={(e) => update("sort", e.target.value)}>
          <option value="name">Sort by name</option>
          <option value="prog">Sort by progress</option>
          <option value="att">Sort by attendance</option>
        </select>
      </div>
      <div className="ub-roster">
        {rows.length === 0 ? (
          <div className="ub-empty">No trainees match. Clear the search or choose another track.</div>
        ) : (
          rows.map((t) => (
            <TraineeRow
              key={t.id}
              t={t}
              open={openId === t.id}
              onToggle={() => update("open", openId === t.id ? null : String(t.id))}
            />
          ))
        )}
      </div>
    </section>
  );
}

function ActivityFeed() {
  const items = [...TRAINEES].sort((a, b) => RECENCY[a.when] - RECENCY[b.when]).slice(0, 6);
  return (
    <section id="activity" aria-labelledby="ub-s3">
      <h2 id="ub-s3">Latest bootcamp activity</h2>
      <p className="ub-sub">The most recent submissions, sessions and assessments.</p>
      <ul className="ub-feed">
        {items.map((t) => (
          <li key={t.id}>
            <time>{t.when}</time>
            <div>
              <b>{t.name}</b><span className="ub-tag">{t.track}</span><br />
              <span className="ub-muted">{t.last}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Welcome() {
  return (
    <div className="ub">
      <style>{css}</style>

      <header className="ub-hero">
        <div className="ub-wrap">
          <h1>Union Bank Trainee Bootcamp</h1>
          <p>Follow your cohort’s progress, see who is active this week, and check your own modules and attendance in one place.</p>
          <div className="ub-meta">
            <span>Cohort <b>{COHORT.name}</b></span>
            <span>Location <b>{COHORT.location}</b></span>
            <span>Duration <b>{MODULES.length} weeks</b></span>
            <span>Version <b>{VERSION}</b></span>
          </div>
          <div className="ub-btns">
            <a className="ub-btn" href="#roster">Find a trainee</a>
            <a className="ub-btn alt" href="#activity">See latest activity</a>
          </div>
          <WeekTimeline />
        </div>
      </header>

      <main className="ub-wrap">
        <section aria-labelledby="ub-s1">
          <h2 id="ub-s1">Cohort at a glance</h2>
          <p className="ub-sub">Figures update from the trainee list below.</p>
          <Stats />
        </section>
        <Roster />
        <ActivityFeed />
      </main>

      <footer>
        <div className="ub-wrap">
          Sample trainee data is shown. Replace the TRAINEES list at the top of this file with your real cohort.
        </div>
      </footer>
    </div>
  );
}

export default Welcome;

const css = `
@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700;800&family=Figtree:wght@400;500;600&display=swap");
.ub{--bg:#f4f7fb;--surface:#fff;--ink:#0a2540;--muted:#5b6b80;--line:#dbe3ee;--navy:#0a2540;--sky:#0097d7;--sky-soft:#e1f3fb;--gold:#e8a317;--ok:#1b8a5a;--warn:#c4571a;
  background:var(--bg);color:var(--ink);font:400 16px/1.55 Figtree,system-ui,sans-serif;min-height:100vh}
@media (prefers-color-scheme:dark){.ub{--bg:#07182b;--surface:#0e2540;--ink:#e8f0f9;--muted:#9fb2c8;--line:#1d3a5c;--navy:#0e2f55;--sky:#3cb8ee;--sky-soft:#12385a;--gold:#f0b73a;--ok:#4cc38a;--warn:#f0905a}}
.ub *{box-sizing:border-box}
.ub h1,.ub h2,.ub h3{font-family:"Bricolage Grotesque",Figtree,sans-serif;line-height:1.1;margin:0}
.ub-wrap{max-width:1080px;margin:0 auto;padding:0 20px}
.ub-hero{background:var(--navy);color:#fff;padding:56px 0 0}
.ub-hero h1{font-size:clamp(2.2rem,6vw,4rem);font-weight:800;max-width:14ch;letter-spacing:-.02em}
.ub-hero p{max-width:52ch;color:#c5d6ea;margin:16px 0 0}
.ub-meta{display:flex;flex-wrap:wrap;gap:8px 24px;margin-top:20px;font-size:.95rem;color:#c5d6ea}
.ub-meta b{color:#fff;font-weight:600}
.ub-btns{display:flex;gap:12px;margin-top:28px;flex-wrap:wrap}
.ub-btn{border:0;border-radius:8px;padding:12px 20px;font:600 1rem Figtree,sans-serif;cursor:pointer;background:var(--sky);color:#041a2e;text-decoration:none}
.ub-btn.alt{background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px #5b7da3}
.ub :focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.ub-track{margin-top:44px;display:grid;grid-template-columns:repeat(8,1fr);overflow-x:auto}
.ub-wk{min-width:112px;padding:14px 12px 18px;border-top:4px solid #2b4a70;font-size:.85rem;color:#9fb6d1}
.ub-wk strong{display:block;color:#fff;font:700 .95rem "Bricolage Grotesque",sans-serif}
.ub-wk.done{border-color:var(--sky)}
.ub-wk.now{border-color:var(--gold);background:rgba(255,255,255,.07);color:#fff}
.ub-wk.now strong::after{content:" · this week";color:var(--gold);font-weight:500}
.ub section{padding:44px 0}
.ub h2{font-size:1.7rem;font-weight:700;margin-bottom:6px}
.ub-sub{color:var(--muted);margin:0 0 22px}
.ub-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));border:1px solid var(--line);border-radius:12px;background:var(--surface);overflow:hidden}
.ub-stat{padding:18px 20px;border-right:1px solid var(--line)}
.ub-stat:last-child{border-right:0}
.ub-stat b{display:block;font:800 2rem "Bricolage Grotesque",sans-serif;color:var(--sky)}
.ub-stat span{color:var(--muted);font-size:.9rem}
.ub-tools{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px}
.ub-tools input,.ub-tools select{font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:10px 12px}
.ub-tools input{flex:1;min-width:200px}
.ub-roster{background:var(--surface);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.ub-row{border-bottom:1px solid var(--line)}
.ub-row:last-child{border-bottom:0}
.ub-head{width:100%;display:grid;grid-template-columns:44px 1.4fr 1fr 70px 1.3fr 20px;gap:14px;align-items:center;padding:14px 16px;background:none;border:0;color:inherit;font:inherit;text-align:left;cursor:pointer}
.ub-head:hover{background:var(--sky-soft)}
.ub-av{width:40px;height:40px;border-radius:50%;background:var(--navy);color:#fff;display:grid;place-items:center;font:700 .85rem "Bricolage Grotesque",sans-serif}
.ub-nm b{display:block;font-weight:600}
.ub-nm small,.ub-tk{color:var(--muted);font-size:.88rem}
.ub-risk{font-style:normal;margin-left:8px;padding:0 8px;border-radius:6px;font-size:.75rem;font-weight:600;color:var(--warn);box-shadow:inset 0 0 0 1px var(--warn)}
.ub-bar{height:8px;background:var(--line);border-radius:4px;overflow:hidden}
.ub-bar i{display:block;height:100%;background:var(--sky);border-radius:4px}
.ub-pct{font-weight:600;font-size:.88rem;margin-top:4px}
.ub-att{font-weight:600}
.ub-att.low{color:var(--warn)}
.ub-chev{transition:transform .2s;color:var(--muted)}
.ub-row.open .ub-chev{transform:rotate(90deg)}
.ub-detail{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));padding:4px 16px 18px 74px;font-size:.93rem}
.ub-detail h3{font-size:.95rem;margin-bottom:8px}
.ub-detail ul{margin:0;padding:0;list-style:none}
.ub-detail li{padding:3px 0;color:var(--muted)}
.ub-detail li.y{color:var(--ink)}
.ub-detail li.y::before{content:"✓ ";color:var(--ok);font-weight:700}
.ub-detail li.n::before{content:"○ "}
.ub-empty{padding:28px;text-align:center;color:var(--muted)}
.ub-feed{list-style:none;margin:0;padding:0;background:var(--surface);border:1px solid var(--line);border-radius:12px}
.ub-feed li{display:flex;gap:14px;padding:14px 18px;border-bottom:1px solid var(--line)}
.ub-feed li:last-child{border-bottom:0}
.ub-feed time{flex:0 0 84px;color:var(--muted);font-size:.85rem;padding-top:2px}
.ub-tag{display:inline-block;border-radius:6px;padding:0 8px;font-size:.78rem;font-weight:600;background:var(--sky-soft);margin-left:6px}
.ub-muted{color:var(--muted)}
.ub footer{padding:28px 0 40px;color:var(--muted);font-size:.88rem;border-top:1px solid var(--line)}
@media (max-width:720px){
  .ub-head{grid-template-columns:40px 1fr 20px;gap:12px}
  .ub-head .ub-tk,.ub-head .ub-att{display:none}
  .ub-head .ub-prog{grid-column:2/3}
  .ub-detail{padding-left:16px}
  .ub-stat{border-right:0;border-bottom:1px solid var(--line)}
}
`;
