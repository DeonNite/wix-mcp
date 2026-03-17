import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "wix-app-copilot-instance-id";

function useHealth() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadHealth() {
      try {
        const response = await fetch("/api/health");
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error || "Failed to load health status");
        }

        if (active) {
          setHealth(payload);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message);
        }
      }
    }

    loadHealth();
    return () => {
      active = false;
    };
  }, []);

  return { health, error };
}

export default function App() {
  const { health, error: healthError } = useHealth();
  const [instances, setInstances] = useState([]);
  const [instanceId, setInstanceId] = useState(() => localStorage.getItem(STORAGE_KEY) ?? "");
  const [instanceLabel, setInstanceLabel] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [loadingInstances, setLoadingInstances] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState(
    "Build a clean consulting-services Wix site with a homepage, services section, about section, lead capture form, and concise SEO copy.",
  );
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Attach a Wix app instance, verify it, then describe the site you want. I will separate planning from any real Wix execution.",
    },
  ]);

  async function loadInstances() {
    setLoadingInstances(true);
    setStatusMessage("");

    try {
      const response = await fetch("/api/wix/instances");
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Failed to load Wix instances");
      }

      setInstances(payload.instances);
    } catch (loadError) {
      setStatusMessage(loadError.message);
    } finally {
      setLoadingInstances(false);
    }
  }

  useEffect(() => {
    loadInstances();
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, instanceId);
  }, [instanceId]);

  const selectedInstance = useMemo(
    () => instances.find((instance) => instance.instanceId === instanceId) ?? null,
    [instanceId, instances],
  );

  async function handleAttach(event) {
    event.preventDefault();
    setStatusMessage("");

    try {
      const response = await fetch("/api/wix/instances", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          instanceId,
          label: instanceLabel,
        }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Failed to attach Wix instance");
      }

      setInstanceId(payload.instance.instanceId);
      setInstanceLabel("");
      setStatusMessage("Wix instance saved locally. Click Verify token to test app OAuth.");
      await loadInstances();
    } catch (attachError) {
      setStatusMessage(attachError.message);
    }
  }

  async function handleVerify() {
    if (!instanceId) {
      setStatusMessage("Enter an instanceId first.");
      return;
    }

    setVerifying(true);
    setStatusMessage("");

    try {
      const response = await fetch(`/api/wix/instances/${encodeURIComponent(instanceId)}/verify`, {
        method: "POST",
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Failed to verify Wix connection");
      }

      setStatusMessage("Wix app token exchange succeeded for this instance.");
      await loadInstances();
    } catch (verifyError) {
      setStatusMessage(verifyError.message);
    } finally {
      setVerifying(false);
    }
  }

  async function handleSend(event) {
    event.preventDefault();

    const nextPrompt = draft.trim();
    if (!nextPrompt) {
      return;
    }

    const nextMessages = [
      ...messages,
      {
        role: "user",
        content: nextPrompt,
      },
    ];

    setMessages(nextMessages);
    setDraft("");
    setSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          instanceId,
          messages: nextMessages,
        }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Failed to get assistant reply");
      }

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: payload.reply,
        },
      ]);
    } catch (sendError) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: `Request failed: ${sendError.message}`,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Wix App Instance OAuth + OpenAI</p>
          <h1>Website copilot scaffold for a real Wix third-party app</h1>
          <p className="lede">
            This app treats Wix authorization as an installed app instance, not as an API-key shortcut.
            The chat can plan site generation work now, and the backend is ready for concrete Wix APIs
            once you choose the exact site surfaces to control.
          </p>
        </div>
        <div className="hero-card">
          <span>Server</span>
          <strong>{health ? "reachable" : "checking"}</strong>
          <small>{healthError || `OpenAI model: ${health?.model ?? "unknown"}`}</small>
          <small>{health?.wixApiKeyIgnored ? "WIX_API_KEY is ignored by design." : ""}</small>
        </div>
      </section>

      <section className="grid">
        <article className="panel">
          <div className="panel-heading">
            <h2>Connect a Wix app instance</h2>
            <button type="button" className="ghost-button" onClick={loadInstances} disabled={loadingInstances}>
              {loadingInstances ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <form className="stack" onSubmit={handleAttach}>
            <label>
              <span>Instance ID</span>
              <input
                value={instanceId}
                onChange={(event) => setInstanceId(event.target.value)}
                placeholder="Paste a Wix app instanceId"
              />
            </label>
            <label>
              <span>Label</span>
              <input
                value={instanceLabel}
                onChange={(event) => setInstanceLabel(event.target.value)}
                placeholder="Acme main site"
              />
            </label>
            <div className="button-row">
              <button type="submit">Attach instance</button>
              <button type="button" className="ghost-button" onClick={handleVerify} disabled={verifying}>
                {verifying ? "Verifying..." : "Verify token"}
              </button>
            </div>
          </form>

          <p className="status-text">{statusMessage || "Use a real installed app instance to verify Wix OAuth."}</p>

          <div className="instance-list">
            {instances.length === 0 ? <p className="muted">No Wix instances stored yet.</p> : null}
            {instances.map((instance) => (
              <button
                type="button"
                key={instance.instanceId}
                className={instance.instanceId === instanceId ? "instance-card selected" : "instance-card"}
                onClick={() => setInstanceId(instance.instanceId)}
              >
                <strong>{instance.label}</strong>
                <span>{instance.instanceId}</span>
                <small>{instance.connected ? "Verified" : "Not verified"}</small>
                {instance.lastError ? <small className="error-text">{instance.lastError}</small> : null}
              </button>
            ))}
          </div>
        </article>

        <article className="panel accent-panel">
          <h2>Connection notes</h2>
          <ul className="notes">
            <li>The supported auth model here is Wix app installation plus backend token exchange.</li>
            <li>The backend performs a real call to Wix `oauth2/access` when you verify an instance.</li>
            <li>The scaffold does not use `WIX_API_KEY`.</li>
            <li>
              I did not wire a fake "website generated" action because I did not find a public one-shot Wix site
              generation API in the docs.
            </li>
          </ul>
          {selectedInstance ? (
            <div className="selected-summary">
              <span>Selected instance</span>
              <strong>{selectedInstance.label}</strong>
              <small>{selectedInstance.instanceId}</small>
            </div>
          ) : (
            <p className="muted">Select or attach an instance to include real Wix auth context in the chat.</p>
          )}
        </article>
      </section>

      <section className="panel chat-panel">
        <div className="panel-heading">
          <h2>Chat</h2>
          <span className="pill">{selectedInstance?.connected ? "Verified Wix auth" : "Planning mode"}</span>
        </div>

        <div className="chat-log">
          {messages.map((message, index) => (
            <article key={`${message.role}-${index}`} className={`message ${message.role}`}>
              <span>{message.role === "assistant" ? "Copilot" : "You"}</span>
              <p>{message.content}</p>
            </article>
          ))}
        </div>

        <form className="chat-form" onSubmit={handleSend}>
          <textarea
            rows={5}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Describe the Wix site you want to create or update."
          />
          <div className="button-row">
            <button type="submit" disabled={sending}>
              {sending ? "Thinking..." : "Send"}
            </button>
            <span className="muted">
              {selectedInstance?.connected
                ? "The assistant knows Wix app auth is verified for this instance."
                : "Without a verified instance, the assistant will stay in planning mode."}
            </span>
          </div>
        </form>
      </section>
    </main>
  );
}

