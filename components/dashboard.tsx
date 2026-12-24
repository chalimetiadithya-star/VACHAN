"use client";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Lightbulb,
  Images,
  FileText,
  LogOut,
  RefreshCw,
  Plus,
  Download,
  Check,
  Trash2,
  Edit,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { categories, type ClubEvent } from "@/lib/content";
import type { ContentRow, Photo } from "@/lib/public-data";
import { send } from "./forms";

type Question = { id: string; label: string; required: boolean };
type EventRow = ClubEvent & {
  status: "projected" | "completed";
  event_date: string | null;
  venue: string;
  questions: Question[];
  accepting: boolean;
  deadline: string | null;
  capacity: number | null;
  archived: boolean;
  registered: number;
};
type Participant = {
  id: string;
  name: string;
  college: string;
  email: string;
  phone: string;
  created_at: string;
  cancelled: boolean;
  attended: boolean;
  answers: { question: string; answer: string }[];
};
type Idea = {
  id: string;
  author: string | null;
  title: string;
  category: string;
  description: string;
  status: string;
  created_at: string;
};
type Data = {
  member: string;
  registrations: number;
  ideas: number;
  active: number;
  colleges: number;
  attendance: number;
  monthly: { month: string; count: number }[];
  events: EventRow[];
  content: ContentRow[];
  photos: Photo[];
  mediaBytes: number;
};
const tabs = [
  ["Overview", LayoutDashboard],
  ["Events", CalendarDays],
  ["Participants", Users],
  ["Idea Box", Lightbulb],
  ["Gallery", Images],
  ["Website content", FileText],
  ["Private reports", FileText],
] as const;
type Tab = (typeof tabs)[number][0];
type Action = (action: string, payload: object) => Promise<boolean>;
const emptyEvent: EventRow = {
  slug: "",
  name: "",
  month: "",
  category: "Public speaking",
  description: "",
  skills: [],
  color: "#d4af37",
  status: "projected",
  event_date: null,
  venue: "",
  questions: [],
  accepting: false,
  deadline: null,
  capacity: null,
  archived: false,
  registered: 0,
};
const dateInput = (s: string | null) =>
  s
    ? new Date(new Date(s).getTime() + 330 * 60000).toISOString().slice(0, 16)
    : "";
const iso = (s: string) => (s ? new Date(s + "+05:30").toISOString() : null);
const dateLabel = (s: string) =>
  new Date(s).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
  });
function Btn({
  children,
  onClick,
  type = "button",
  danger = false,
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      className={"admin-btn" + (danger ? " admin-danger" : "")}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
function Empty({ children }: { children: ReactNode }) {
  return <div className="admin-empty">{children}</div>;
}
async function imageData(file: File): Promise<string> {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 20000000
  )
    throw Error("Choose a JPEG, PNG or WebP under 20 MB.");
  const bitmap = await createImageBitmap(file);
  try {
    const c = document.createElement("canvas");
    const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
    c.width = Math.max(1, Math.round(bitmap.width * scale));
    c.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = c.getContext("2d");
    if (!ctx) throw Error("Image processing is unavailable.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bitmap, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.78).split(",")[1];
  } finally {
    bitmap.close();
  }
}
function Upload({
  target,
  act,
  label,
}: {
  target: { event: string } | { album: string };
  act: Action;
  label: string;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <form
      className="admin-upload"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const file = fd.get("file");
        if (!(file instanceof File) || !file.size) return;
        setBusy(true);
        setError("");
        try {
          if (
            await act("uploadImage", {
              ...target,
              caption: String(fd.get("caption") || ""),
              data: await imageData(file),
            })
          )
            form.reset();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Upload failed.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        {label}
        <input
          type="file"
          name="file"
          accept="image/jpeg,image/png,image/webp"
          required
        />
      </label>
      <label>
        Caption / alt text
        <input name="caption" maxLength={160} />
      </label>
      <label className="admin-check">
        <input type="checkbox" required /> I have permission to publish this
        image publicly.
      </label>
      <Btn type="submit" disabled={busy}>
        {busy ? "Compressing / uploading…" : "Upload image"}
      </Btn>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
function EventEditor({
  event,
  act,
  close,
}: {
  event: EventRow;
  act: Action;
  close: () => void;
}) {
  const [questions, setQuestions] = useState(event.questions);
  return (
    <form
      className="admin-panel admin-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget),
          get = (k: string) => String(f.get(k) || "");
        const name = get("name"),
          slug =
            event.slug ||
            (name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "")
              .slice(0, 45) || "event") +
              "-" +
              crypto.randomUUID().slice(0, 8);
        if (
          await act("saveEvent", {
            slug,
            content: {
              name,
              month: get("month"),
              category: get("category"),
              description: get("description"),
              skills: get("skills")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
              color: event.color,
              alternate: f.has("alternate"),
              schedule: get("schedule"),
              participation: get("participation"),
              highlights: get("highlights")
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean),
            },
            questions,
            status: get("status"),
            eventDate: iso(get("eventDate")),
            venue: get("venue"),
            accepting: f.has("accepting"),
            deadline: iso(get("deadline")),
            capacity: get("capacity") ? Number(get("capacity")) : null,
          })
        )
          close();
      }}
    >
      <div className="admin-section-head">
        <h2>{event.slug ? "Edit event" : "Create event"}</h2>
        <Btn onClick={close}>Cancel</Btn>
      </div>
      <div className="admin-fields">
        <label>
          Event name
          <input
            name="name"
            defaultValue={event.name}
            required
            maxLength={120}
          />
        </label>
        <label>
          Month / schedule label
          <input
            name="month"
            defaultValue={event.month}
            required
            maxLength={40}
          />
        </label>
        <label>
          Category
          <select name="category" defaultValue={event.category}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Event status
          <select name="status" defaultValue={event.status}>
            <option value="projected">Upcoming / projected</option>
            <option value="completed">Completed</option>
          </select>
        </label>
        <label>
          Event date & time (IST)
          <input
            type="datetime-local"
            name="eventDate"
            defaultValue={dateInput(event.event_date)}
          />
        </label>
        <label>
          Venue
          <input name="venue" maxLength={160} defaultValue={event.venue} />
        </label>
      </div>
      <div className="admin-fields">
        <label>
          Time / schedule note (optional)
          <input
            name="schedule"
            maxLength={100}
            defaultValue={event.schedule}
          />
        </label>
        <label>
          Reported participation (optional)
          <input
            name="participation"
            maxLength={100}
            defaultValue={event.participation}
          />
        </label>
      </div>
      <label>
        Event highlights (one per line, up to 8)
        <textarea
          name="highlights"
          rows={4}
          defaultValue={event.highlights?.join("\n")}
        />
      </label>
      <label>
        Description
        <textarea
          name="description"
          rows={4}
          required
          maxLength={3000}
          defaultValue={event.description}
        />
      </label>
      <label>
        Skills (comma separated, up to 8)
        <input name="skills" defaultValue={event.skills.join(", ")} />
      </label>
      <div className="admin-fields">
        <label>
          Registration deadline (IST)
          <input
            name="deadline"
            type="datetime-local"
            defaultValue={dateInput(event.deadline)}
          />
        </label>
        <label>
          Capacity
          <input
            name="capacity"
            type="number"
            min={1}
            max={10000}
            defaultValue={event.capacity ?? ""}
          />
        </label>
      </div>
      <label className="admin-check">
        <input
          type="checkbox"
          name="accepting"
          defaultChecked={event.accepting}
          disabled={event.archived}
        />{" "}
        Open registrations
      </label>
      <label className="admin-check">
        <input
          type="checkbox"
          name="alternate"
          defaultChecked={event.alternate}
        />{" "}
        Alternate activity
      </label>
      <h3>Custom registration questions</h3>
      <p className="muted small">
        Name, college, email and phone are always required. Add up to eight
        short-text questions. Do not request sensitive personal information.
      </p>
      {questions.map((q, i) => (
        <div className="admin-question" key={q.id}>
          <label>
            Question {i + 1}
            <input
              value={q.label}
              required
              maxLength={120}
              onChange={(e) =>
                setQuestions((old) =>
                  old.map((x) =>
                    x.id === q.id ? { ...x, label: e.target.value } : x,
                  ),
                )
              }
            />
          </label>
          <label className="admin-check">
            <input
              type="checkbox"
              checked={q.required}
              onChange={(e) =>
                setQuestions((old) =>
                  old.map((x) =>
                    x.id === q.id ? { ...x, required: e.target.checked } : x,
                  ),
                )
              }
            />{" "}
            Required
          </label>
          <Btn
            danger
            onClick={() =>
              setQuestions((old) => old.filter((x) => x.id !== q.id))
            }
          >
            Remove
          </Btn>
        </div>
      ))}
      <div className="admin-actions">
        <Btn
          disabled={questions.length >= 8}
          onClick={() =>
            setQuestions((old) => [
              ...old,
              { id: crypto.randomUUID(), label: "", required: false },
            ])
          }
        >
          <Plus size={16} /> Add question
        </Btn>
        <button className="button button-gold" type="submit">
          Save event
        </button>
      </div>
    </form>
  );
}
function Events({ data, act }: { data: Data; act: Action }) {
  const [editing, setEditing] = useState<EventRow | null>(null),
    [poster, setPoster] = useState("");
  if (editing)
    return (
      <EventEditor event={editing} act={act} close={() => setEditing(null)} />
    );
  return (
    <>
      <div className="admin-section-head">
        <div>
          <h2>Manage events</h2>
          <p className="muted">
            Create, publish, schedule and control registration.
          </p>
        </div>
        <button
          className="button button-gold"
          onClick={() => setEditing(emptyEvent)}
        >
          <Plus size={18} /> New event
        </button>
      </div>
      <div className="admin-list">
        {data.events.map((e) => (
          <article className="admin-panel" key={e.slug}>
            <div className="admin-section-head">
              <div>
                <span className="pill">
                  {e.archived
                    ? "Archived"
                    : e.status === "completed"
                      ? "Completed"
                      : e.accepting &&
                          e.deadline &&
                          new Date(e.deadline) > new Date()
                        ? "Open"
                        : "Closed"}
                </span>
                <h3>{e.name}</h3>
                <p className="muted small">
                  {e.month} · {e.category} · {e.registered} /{" "}
                  {e.capacity ?? "—"} registrations
                </p>
              </div>
              {e.poster && (
                <img
                  className="admin-thumbnail"
                  src={"/media/" + e.poster}
                  alt={e.name + " poster"}
                />
              )}
            </div>
            <div className="admin-actions">
              <Btn onClick={() => setEditing(e)}>
                <Edit size={16} /> Edit
              </Btn>
              {!e.archived && (
                <Btn
                  onClick={() => setPoster((p) => (p === e.slug ? "" : e.slug))}
                >
                  Poster
                </Btn>
              )}
              <Btn
                danger={!e.archived}
                onClick={() => {
                  if (
                    e.archived ||
                    confirm(
                      "Remove this event from public view? Registrations will be retained.",
                    )
                  )
                    void act("archiveEvent", {
                      slug: e.slug,
                      archived: !e.archived,
                    });
                }}
              >
                {e.archived ? "Restore" : "Archive / delete"}
              </Btn>
            </div>
            {poster === e.slug && (
              <>
                <Upload
                  target={{ event: e.slug }}
                  act={act}
                  label="Event poster"
                />
                {e.poster && (
                  <Btn
                    danger
                    onClick={() => {
                      if (confirm("Remove poster?"))
                        void act("deleteImage", { id: e.poster });
                    }}
                  >
                    Remove poster
                  </Btn>
                )}
              </>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
function csvCell(v: unknown) {
  let s = String(v ?? "");
  if (/^[\s\uFEFF]*[=+\-@]/.test(s) || /^[\t\r\n]/.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
function Participants({ data, act }: { data: Data; act: Action }) {
  const [slug, setSlug] = useState(data.events[0]?.slug || ""),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState("all"),
    [offset, setOffset] = useState(0),
    [rows, setRows] = useState<Participant[]>([]),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false),
    [exporting, setExporting] = useState(false);
  const load = useCallback(async () => {
    if (!slug) return;
    setBusy(true);
    setStatus("");
    const r = await send("participants", { slug, query, filter, offset });
    setRows(r.participants || []);
    setStatus(r.error || "");
    setBusy(false);
  }, [slug, query, filter, offset]);
  useEffect(() => {
    let live = true;
    if (!slug) return;
    setBusy(true);
    setRows([]);
    const timer = setTimeout(
      () =>
        send("participants", { slug, query, filter, offset }).then((r) => {
          if (live) {
            setRows(r.participants || []);
            setStatus(r.error || "");
            setBusy(false);
          }
        }),
      250,
    );
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [slug, query, filter, offset]);
  async function download() {
    setExporting(true);
    setStatus("");
    try {
      const all: Participant[] = [];
      for (let i = 0; i <= 100000; i += 100) {
        const r = await send("participants", {
          slug,
          query,
          filter,
          offset: i,
        });
        if (r.error) throw Error(r.error);
        all.push(...r.participants);
        if (r.participants.length < 100) break;
      }
      if (all.length > 100000)
        throw Error("Export is too large; narrow your search or filter.");
      const lines = [
        [
          "ID",
          "Name",
          "College",
          "Email",
          "Phone",
          "Status",
          "Registered",
          "Custom answers",
        ],
        ...all.map((r) => [
          r.id,
          r.name,
          r.college,
          r.email,
          r.phone,
          r.cancelled ? "Cancelled" : r.attended ? "Attended" : "Registered",
          r.created_at,
          r.answers.map((a) => a.question + ": " + a.answer).join("; "),
        ]),
      ]
        .map((r) => r.map(csvCell).join(","))
        .join("\r\n");
      const url = URL.createObjectURL(
        new Blob(["\uFEFF", lines], { type: "text/csv;charset=utf-8" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = slug + "-participants.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Export failed");
    } finally {
      setExporting(false);
    }
  }
  return (
    <>
      <div className="admin-section-head">
        <div>
          <h2>Participants</h2>
          <p className="muted">
            Private contact details. Export only for authorized club operations.
          </p>
        </div>
        <Btn disabled={!slug || exporting || busy} onClick={download}>
          <Download size={16} />
          {exporting ? "Exporting…" : "Export CSV (Excel)"}
        </Btn>
      </div>
      <div className="admin-fields admin-panel">
        <label>
          Event
          <select
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setOffset(0);
            }}
          >
            {data.events.map((e) => (
              <option key={e.slug} value={e.slug}>
                {e.name}
                {e.archived ? " (archived)" : ""}
              </option>
            ))}
          </select>
        </label>
        <label>
          Search participants
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOffset(0);
            }}
            placeholder="Name, college, email or phone"
          />
        </label>
        <label>
          Filter
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setOffset(0);
            }}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="attended">Attended</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
      </div>
      {status && <p role="alert">{status}</p>}
      {busy ? (
        <Empty>Loading participants…</Empty>
      ) : rows.length === 0 ? (
        <Empty>No matching participants.</Empty>
      ) : (
        <div className="admin-participants">
          {rows.map((r) => (
            <article key={r.id} className="admin-panel admin-person">
              <div>
                <h3>{r.name}</h3>
                <p>{r.college}</p>
                <span className="pill">
                  {r.cancelled
                    ? "Cancelled"
                    : r.attended
                      ? "Attended"
                      : "Registered"}
                </span>
              </div>
              <div className="admin-contact">
                <p>{r.email}</p>
                <p>{r.phone}</p>
                <p className="muted small">{dateLabel(r.created_at)}</p>
                {r.answers.map((a, i) => (
                  <p key={i} className="small">
                    {a.question}: {a.answer || "—"}
                  </p>
                ))}
              </div>
              <div className="admin-actions">
                {!r.cancelled && (
                  <>
                    <Btn
                      onClick={async () => {
                        if (
                          await act("participantUpdate", {
                            id: r.id,
                            operation: r.attended ? "unattend" : "attend",
                          })
                        )
                          await load();
                      }}
                    >
                      <Check size={16} />
                      {r.attended ? "Undo attendance" : "Mark attended"}
                    </Btn>
                    <Btn
                      danger
                      onClick={async () => {
                        if (
                          confirm(
                            "Cancel this registration and release its slot?",
                          ) &&
                          (await act("participantUpdate", {
                            id: r.id,
                            operation: "cancel",
                          }))
                        )
                          await load();
                      }}
                    >
                      Cancel registration
                    </Btn>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      <div className="admin-actions">
        <Btn
          disabled={offset === 0 || busy}
          onClick={() => setOffset((o) => Math.max(0, o - 100))}
        >
          Previous
        </Btn>
        <span>Page {offset / 100 + 1}</span>
        <Btn
          disabled={rows.length < 100 || busy}
          onClick={() => setOffset((o) => o + 100)}
        >
          Next
        </Btn>
      </div>
    </>
  );
}
const statuses = [
  ["Submitted", "Pending"],
  ["Under Review", "Under Review"],
  ["Approved", "Accepted"],
  ["Rejected", "Rejected"],
  ["In Progress", "In Progress"],
  ["Implemented", "Implemented"],
];
function Ideas({ act }: { act: Action }) {
  const [rows, setRows] = useState<Idea[]>([]),
    [offset, setOffset] = useState(0),
    [msg, setMsg] = useState("Loading ideas…");
  const load = useCallback(async () => {
    const r = await send("listIdeas", { offset });
    setRows(r.ideas || []);
    setMsg(r.error || "");
  }, [offset]);
  useEffect(() => {
    void load();
  }, [load]);
  return (
    <>
      <div className="admin-section-head">
        <div>
          <h2>Idea Box</h2>
          <p className="muted">
            Review submissions and update their public tracking status.
          </p>
        </div>
        <Btn onClick={load}>
          <RefreshCw size={16} /> Refresh
        </Btn>
      </div>
      {msg ? (
        <Empty>{msg}</Empty>
      ) : !rows.length ? (
        <Empty>No ideas on this page.</Empty>
      ) : (
        rows.map((i) => (
          <article key={i.id} className="admin-panel admin-idea">
            <p className="eyebrow">{i.category}</p>
            <h3>{i.title}</h3>
            <p className="muted small">
              {i.author || "Anonymous"} · {dateLabel(i.created_at)}
            </p>
            <p className="admin-pre">{i.description}</p>
            <form
              className="admin-actions"
              onSubmit={async (e) => {
                e.preventDefault();
                const status = new FormData(e.currentTarget).get("status");
                if (await act("review", { id: i.id, status })) await load();
              }}
            >
              <label>
                Status
                <select name="status" defaultValue={i.status}>
                  {statuses.map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <button className="button button-gold" type="submit">
                Save status
              </button>
            </form>
          </article>
        ))
      )}
      <div className="admin-actions">
        <Btn disabled={!offset} onClick={() => setOffset((o) => o - 100)}>
          Previous
        </Btn>
        <Btn
          disabled={rows.length < 100}
          onClick={() => setOffset((o) => o + 100)}
        >
          Next
        </Btn>
      </div>
    </>
  );
}
const kindLabels = {
  announcement: "Announcement",
  team: "Team member",
  achievement: "Achievement",
  album: "Album",
};
function ContentEditor({
  kind,
  row,
  events,
  act,
  close,
}: {
  kind: ContentRow["kind"];
  row?: ContentRow;
  events: EventRow[];
  act: Action;
  close: () => void;
}) {
  return (
    <form
      className="admin-panel admin-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (
          await act("saveContent", {
            id: row?.id,
            kind,
            title: f.get("title"),
            body: f.get("body"),
            eventSlug: kind === "album" ? f.get("eventSlug") || null : null,
          })
        )
          close();
      }}
    >
      <h3>
        {row ? "Edit" : "Publish"} {kindLabels[kind].toLowerCase()}
      </h3>
      <label>
        {kind === "team" ? "Public name" : "Title"}
        <input
          name="title"
          required
          maxLength={160}
          defaultValue={row?.title}
        />
      </label>
      <label>
        {kind === "team" ? "Role and approved public bio" : "Description"}
        <textarea
          name="body"
          maxLength={3000}
          rows={4}
          defaultValue={row?.body}
        />
      </label>
      {kind === "album" && (
        <label>
          Linked event (optional)
          <select name="eventSlug" defaultValue={row?.event_slug || ""}>
            <option value="">Standalone album</option>
            {events
              .filter((e) => !e.archived || e.slug === row?.event_slug)
              .map((e) => (
                <option value={e.slug} key={e.slug}>
                  {e.name}
                </option>
              ))}
          </select>
        </label>
      )}
      <p className="muted small">
        Published immediately on the public website. Include only approved
        public information.
      </p>
      <div className="admin-actions">
        <button className="button button-gold" type="submit">
          Publish changes
        </button>
        <Btn onClick={close}>Cancel</Btn>
      </div>
    </form>
  );
}
function Content({
  data,
  act,
  gallery = false,
}: {
  data: Data;
  act: Action;
  gallery?: boolean;
}) {
  const [kind, setKind] = useState<ContentRow["kind"]>(
      gallery ? "album" : "announcement",
    ),
    [edit, setEdit] = useState<ContentRow | "new" | null>(null);
  const list = data.content.filter((c) => c.kind === kind);
  return (
    <>
      <div className="admin-section-head">
        <div>
          <h2>{gallery ? "Gallery & albums" : "Website content"}</h2>
          <p className="muted">
            {gallery
              ? "Publish approved event photographs."
              : "Publish announcements, team profiles and milestones."}
          </p>
        </div>
        <button className="button button-gold" onClick={() => setEdit("new")}>
          <Plus size={18} /> New {kindLabels[kind].toLowerCase()}
        </button>
      </div>
      {gallery ? (
        <p className="muted small">
          Media used: {(data.mediaBytes / 1000000).toFixed(2)} / 30 MB · Images
          are compressed automatically.
        </p>
      ) : (
        <label className="admin-filter">
          Content type
          <select
            value={kind}
            onChange={(e) => {
              setKind(e.target.value as ContentRow["kind"]);
              setEdit(null);
            }}
          >
            {(["announcement", "team", "achievement"] as const).map((k) => (
              <option key={k} value={k}>
                {kindLabels[k]}s
              </option>
            ))}
          </select>
        </label>
      )}
      {edit && (
        <ContentEditor
          key={edit === "new" ? "new" : edit.id}
          kind={kind}
          events={data.events}
          row={edit === "new" ? undefined : edit}
          act={act}
          close={() => setEdit(null)}
        />
      )}
      {!list.length ? (
        <Empty>No published {kindLabels[kind].toLowerCase()}s.</Empty>
      ) : (
        list.map((c) => (
          <article className="admin-panel admin-content" key={c.id}>
            <div>
              <h3>{c.title}</h3>
              <p className="admin-pre muted">{c.body}</p>
            </div>
            <div className="admin-actions">
              <Btn onClick={() => setEdit(c)}>
                <Edit size={16} /> Edit
              </Btn>
              <Btn
                danger
                onClick={() => {
                  if (
                    confirm(
                      gallery
                        ? "Delete album and all of its photos?"
                        : "Delete this public content?",
                    )
                  )
                    void act("deleteContent", { id: c.id });
                }}
              >
                <Trash2 size={16} /> Delete
              </Btn>
            </div>
            {gallery && (
              <>
                <div className="admin-photo-grid">
                  {data.photos
                    .filter((p) => p.album === c.id)
                    .map((p) => (
                      <figure key={p.id}>
                        <img
                          src={"/media/" + p.id}
                          alt={p.caption || c.title}
                          loading="lazy"
                        />
                        <figcaption>{p.caption}</figcaption>
                        <Btn
                          danger
                          onClick={() => {
                            if (confirm("Delete this photo?"))
                              void act("deleteImage", { id: p.id });
                          }}
                        >
                          Remove
                        </Btn>
                      </figure>
                    ))}
                </div>
                <Upload
                  target={{ album: c.id }}
                  label="Add photograph"
                  act={act}
                />
              </>
            )}
          </article>
        ))
      )}
    </>
  );
}
type ReportRow = {
  id: string;
  title: string;
  filename: string;
  bytes: number;
  created_at: string;
};
function Reports() {
  const [reports, setReports] = useState<ReportRow[]>([]),
    [status, setStatus] = useState("Loading private reports…"),
    [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const r = await send("listReports");
    setReports(r.reports || []);
    setStatus(r.error || "");
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  async function download(id: string) {
    setBusy(true);
    setStatus("");
    try {
      const r = await send("reportDownload", { id });
      if (r.error) throw Error(r.error);
      const data = Uint8Array.from(atob(r.data), (c) => c.charCodeAt(0));
      const blob = new Blob([data], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = r.filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Download failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="admin-section-head">
        <div>
          <h2>Private reports</h2>
          <p className="muted">
            Official club documentation. Only signed-in core members can list or
            download reports.
          </p>
        </div>
        <Btn onClick={load}>
          <RefreshCw size={16} /> Refresh
        </Btn>
      </div>
      {status && <p role="status">{status}</p>}
      {!status && !reports.length ? (
        <Empty>No private reports yet.</Empty>
      ) : (
        reports.map((r) => (
          <article className="admin-panel admin-section-head" key={r.id}>
            <div>
              <p className="eyebrow">
                <ShieldCheck size={16} /> Core only
              </p>
              <h3>{r.title}</h3>
              <p className="muted small">
                Word document · {(r.bytes / 1000000).toFixed(2)} MB
              </p>
            </div>
            <Btn disabled={busy} onClick={() => void download(r.id)}>
              <Download size={16} />
              {busy ? "Downloading…" : "Download report"}
            </Btn>
          </article>
        ))
      )}
    </>
  );
}
function Overview({ data, choose }: { data: Data; choose: (t: Tab) => void }) {
  const cards = [
    ["Active registrations", data.registrations, Users],
    ["Open events", data.active, CalendarDays],
    ["Ideas received", data.ideas, Lightbulb],
    ["Colleges represented", data.colleges, ShieldCheck],
  ] as const;
  const max = Math.max(1, ...data.monthly.map((x) => x.count));
  return (
    <>
      <div className="admin-section-head">
        <div>
          <h2>Club overview</h2>
          <p className="muted">
            Live figures from Supabase. Updates every minute.
          </p>
        </div>
      </div>
      <div className="admin-metrics">
        {cards.map(([label, n, Icon]) => (
          <article className="admin-panel admin-metric" key={label}>
            <Icon size={21} />
            <p>{label}</p>
            <strong>{n.toLocaleString("en-IN")}</strong>
          </article>
        ))}
      </div>
      <div className="admin-overview">
        <article className="admin-panel">
          <h3>Registrations by month</h3>
          {data.monthly.length ? (
            <div className="admin-bars">
              {data.monthly.map((m) => (
                <div key={m.month}>
                  <span>{m.month}</span>
                  <div className="admin-track">
                    <span style={{ width: (m.count / max) * 100 + "%" }} />
                  </div>
                  <strong>{m.count}</strong>
                </div>
              ))}
            </div>
          ) : (
            <Empty>No registrations yet.</Empty>
          )}
        </article>
        <article className="admin-panel">
          <h3>Attendance</h3>
          <strong className="admin-big">{data.attendance}</strong>
          <p className="muted">
            of {data.registrations} active registrations marked attended
          </p>
          <div className="admin-actions">
            <Btn onClick={() => choose("Participants")}>
              Manage participants
            </Btn>
          </div>
        </article>
      </div>
      <article className="admin-panel">
        <h3>Event activity</h3>
        {data.events
          .filter((e) => !e.archived)
          .map((e) => (
            <div className="admin-activity" key={e.slug}>
              <span>{e.name}</span>
              <strong>
                {e.registered} / {e.capacity ?? "—"}
              </strong>
            </div>
          ))}
        <div className="admin-actions">
          <Btn onClick={() => choose("Events")}>Manage events</Btn>
        </div>
      </article>
    </>
  );
}
export function Dashboard() {
  const [data, setData] = useState<Data | null>(null),
    [tab, setTab] = useState<Tab>("Overview"),
    [message, setMessage] = useState(""),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [accessError, setAccessError] = useState("");
  const refresh = useCallback(async () => {
    const r = await send("dashboard");
    if (r.error) {
      setAccessError(r.error);
      if (/session|sign in/i.test(r.error)) setData(null);
      setLoading(false);
      return false;
    }
    setData(r);
    setAccessError("");
    setLoading(false);
    return true;
  }, []);
  useEffect(() => {
    void refresh();
    const t = setInterval(() => void refresh(), 60000);
    return () => clearInterval(t);
  }, [refresh]);
  const act: Action = async (action, payload) => {
    if (busy) return false;
    setBusy(true);
    setMessage("");
    try {
      const r = await send(action, payload);
      if (r.error) {
        setMessage(r.error);
        if (/session|sign in/i.test(r.error)) {
          setData(null);
          setAccessError(r.error);
        }
        return false;
      }
      setMessage("Changes saved.");
      await refresh();
      return true;
    } finally {
      setBusy(false);
    }
  };
  if (!data)
    return (
      <section className="section">
        <div className="container narrow">
          <div className="panel">
            <h1>{loading ? "Loading core dashboard" : "Core dashboard"}</h1>
            <p className="muted">
              {loading
                ? "Checking your session…"
                : accessError || "Sign in to continue."}
            </p>
            <Link className="button button-gold mt-5" href="/core">
              Go to core login
            </Link>
          </div>
        </div>
      </section>
    );
  return (
    <section className="admin-shell container">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <ShieldCheck size={23} />
          <div>
            <strong>Vachan Core</strong>
            <span>{data.member}</span>
          </div>
        </div>
        <nav aria-label="Dashboard sections">
          {tabs.map(([t, Icon]) => (
            <button
              key={t}
              aria-current={tab === t ? "page" : undefined}
              onClick={() => {
                setTab(t);
                setMessage("");
              }}
            >
              <Icon size={19} />
              {t}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <Link href="/">
            <ArrowLeft size={16} /> Public site
          </Link>
          <button
            onClick={async () => {
              const r = await send("logout");
              if (r.error) {
                setMessage(r.error);
                return;
              }
              location.assign("/core");
            }}
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-top">
          <div>
            <p className="eyebrow">Core administration</p>
            <h1>{tab}</h1>
          </div>
          <Btn disabled={busy} onClick={() => void refresh()}>
            <RefreshCw size={16} /> Refresh
          </Btn>
        </header>
        {(message || accessError) && (
          <div className="admin-notice" role="status">
            {message || accessError}
          </div>
        )}
        <fieldset disabled={busy} className="admin-workspace">
          {tab === "Overview" ? (
            <Overview data={data} choose={setTab} />
          ) : tab === "Events" ? (
            <Events data={data} act={act} />
          ) : tab === "Participants" ? (
            <Participants data={data} act={act} />
          ) : tab === "Idea Box" ? (
            <Ideas act={act} />
          ) : tab === "Private reports" ? (
            <Reports />
          ) : tab === "Gallery" ? (
            <Content key="gallery" data={data} act={act} gallery />
          ) : (
            <Content key="content" data={data} act={act} />
          )}
        </fieldset>
      </div>
    </section>
  );
}
