"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
export async function send(action: string, data: object = {}) {
  try {
    return await (
      await fetch("/api/" + action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
    ).json();
  } catch {
    return { error: "Connection interrupted. Please try again." };
  }
}
function Form({
  action,
  children,
  extra = {},
  done,
  label,
}: {
  action: string;
  children?: React.ReactNode;
  extra?: object;
  done: (data: Record<string, string>) => string;
  label: string;
}) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  return (
    <form
      className="form-stack"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setMessage("");
        const form = e.currentTarget;
        const data = await send(action, {
          ...Object.fromEntries(new FormData(form)),
          ...(action === "register"
            ? {
                answers: Object.fromEntries(
                  [...new FormData(form)]
                    .filter(([key]) => key.startsWith("question-"))
                    .map(([key, value]) => [key.slice(9), value]),
                ),
              }
            : {}),
          ...extra,
        });
        setBusy(false);
        if (data.error) {
          setMessage(data.error);
          return;
        }
        setMessage(done(data));
        if (action !== "track") form.reset();
      }}
    >
      {children}
      <button className="button button-gold" disabled={busy}>
        {busy ? "Please wait…" : label}
      </button>
      <output
        style={{ overflowWrap: "anywhere", userSelect: "all" }}
        aria-live="polite"
      >
        {message}
      </output>
    </form>
  );
}
export function Registration({ slug }: { slug: string }) {
  const [state, set] = useState<{
    open: boolean;
    error?: string;
    deadline: string;
    questions?: { id: string; label: string; required: boolean }[];
  }>({ open: false, error: "", deadline: "" });
  const [id, save] = useState("");
  useEffect(() => {
    let live = true;
    send("availability", { slug }).then((d) => {
      if (live) set(d);
    });
    return () => {
      live = false;
    };
  }, [slug]);
  if (id)
    return (
      <>
        <h2>Registration confirmed</h2>
        <p>Save your registration ID</p>
        <strong style={{ overflowWrap: "anywhere", userSelect: "all" }}>
          {id}
        </strong>
      </>
    );
  if (!state.open)
    return (
      <>
        <h2>Registration isn’t open yet</h2>
        <p>{state.error || "Check announcements for registration updates."}</p>
        <Link className="button button-outline" href="/announcements">
          View announcements
        </Link>
      </>
    );
  return (
    <>
      <h2>Register for this event</h2>
      <p>
        Closes{" "}
        {new Date(state.deadline).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
        })}{" "}
        IST. The core team uses these details to coordinate participation.
      </p>
      <Form
        action="register"
        extra={{ slug }}
        label="Register"
        done={(d) => {
          save(d.id);
          return "";
        }}
      >
        <label>
          Name
          <input name="name" required maxLength={100} />
        </label>
        <label>
          College
          <input name="college" required maxLength={160} />
        </label>
        <label>
          Email
          <input name="email" type="email" required maxLength={254} />
        </label>
        <label>
          Phone number
          <input
            type="tel"
            name="phone"
            pattern="[+]?[0-9]{7,15}"
            placeholder="7–15 digits, optional leading +"
            required
          />
        </label>
        {state.questions?.map((q) => (
          <label key={q.id}>
            {q.label}
            {q.required ? " *" : ""}
            <input
              name={"question-" + q.id}
              maxLength={500}
              required={q.required}
            />
          </label>
        ))}
      </Form>
    </>
  );
}
export function IdeasForm({ types }: { types: string[] }) {
  const [anon, set] = useState(true);
  return (
    <>
      <Form
        action="ideas"
        label="Submit idea"
        done={(d) =>
          "Submitted. Save this private tracking code now. " + d.code
        }
      >
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={anon}
            onChange={(e) => set(e.target.checked)}
          />
          Submit anonymously
        </label>
        {!anon && (
          <label>
            Your name
            <input required name="author" maxLength={100} />
          </label>
        )}
        <label>
          Idea title
          <input required name="title" maxLength={120} />
        </label>
        <label>
          Category
          <select name="category">
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Description
          <textarea name="description" required rows={4} maxLength={3000} />
        </label>
      </Form>
      <h2>Track an idea</h2>
      <Form
        action="track"
        label="Check status"
        done={(d) =>
          "Status · " +
          (d.status === "Submitted"
            ? "Pending"
            : d.status === "Approved"
              ? "Accepted"
              : d.status)
        }
      >
        <label>
          Private tracking code
          <input required name="code" pattern="[a-f0-9]{48}" />
        </label>
      </Form>
    </>
  );
}
export function CoreForm({ names }: { names: string[] }) {
  const [session, set] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    send("session").then((d) => {
      if (d.member) set(d);
    });
  }, []);
  if (session)
    return (
      <>
        <p>Signed in as {session.member} · shared account</p>
        <Link className="button button-gold" href="/core/dashboard">
          Open dashboard
        </Link>
        <p>
          {session.registrations} registrations · {session.ideas} ideas
        </p>
        <Form
          action="logout"
          label="Sign out"
          done={() => {
            set(null);
            return "";
          }}
        />
      </>
    );
  if (!names.length) return <p>Core access is awaiting configuration.</p>;
  return (
    <Form
      action="login"
      label="Sign in"
      done={() => {
        location.assign("/core/dashboard");
        return "Signed in";
      }}
    >
      <label>
        Core member role
        <select required name="member">
          <option value="">Select your role</option>
          {names.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label>
        Shared password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
    </Form>
  );
}
