import { useState, useEffect, useCallback, useRef } from "react";

// ── Configuration ────────────────────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3000/api";

// ── Service metadata (UI only — backend owns the actual pricing logic) ────────
const SERVICES = {
  1: {
    key: "Q1", vKey: "V1", label: "Anytime Data", icon: "📶", unit: "GB",
    quantities: [0.5, 1, 2, 3, 5, 8, 10, 15, 20, "U"],
    colors: { bg: "#E8F4FD", accent: "#1A78C2", pill: "#D0E9F8" },
  },
  2: {
    key: "Q2", vKey: "V2", label: "Night Data", icon: "🌙", unit: "GB",
    quantities: [0.5, 1, 2, 3, 5, 8, 10, 15, "U"],
    colors: { bg: "#EDE8FD", accent: "#6B3DC2", pill: "#DDD5FB" },
  },
  3: {
    key: "Q3", vKey: "V3", label: "App Data", icon: "📱", unit: "GB",
    quantities: [0.5, 1, 2, 3, 5, 8, 10, "U"],
    colors: { bg: "#E8FDF0", accent: "#1A9C52", pill: "#C8F2DC" },
  },
  4: {
    key: "Q4", vKey: "V4", label: "Voice Minutes", icon: "📞", unit: "min",
    quantities: [10, 25, 50, 100, 250, 500, "U"],
    colors: { bg: "#FDF4E8", accent: "#C27A1A", pill: "#F8E5C0" },
  },
  5: {
    key: "Q5", vKey: "V5", label: "SMS", icon: "💬", unit: "SMS",
    quantities: [10, 25, 50, 100, 250, 500, "U"],
    colors: { bg: "#FDE8EE", accent: "#C21A4A", pill: "#F8C8D8" },
  },
};

const VALIDITY_OPTIONS = [1, 3, 5, 7, 10, 14, 21, 30];

// ── Helper: debounce ────────────────────────────────────────────────────────
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

// ── Add / Edit Service Modal ───────────────────────────────────────────────
function ServiceModal({ initial, onSave, onClose }) {
  const [serviceIdx, setServiceIdx] = useState(initial?.idx || 1);
  const [qty, setQty]               = useState(initial?.qty ?? "");
  const [validity, setValidity]     = useState(initial?.validity ?? 7);

  const svc = SERVICES[serviceIdx];
  const isUnlimited = qty === "U";

  useEffect(() => {
    if (!initial) { setQty(""); setValidity(7); }
  }, [serviceIdx, initial]);

  const canSave = qty !== "" && (isUnlimited || validity);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(13,27,42,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 16 }}>
      <div style={{ background: "#fff", borderRadius: 20, padding: 32, width: 440, maxWidth: "100%", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 60px rgba(0,0,0,0.25)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 20, color: "#0D1B2A" }}>
            {initial ? "Edit service" : "Add a service"}
          </span>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#888", lineHeight: 1 }}>×</button>
        </div>

        {/* Service type */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 600, color: "#888", letterSpacing: 1, textTransform: "uppercase" }}>Service type</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            {Object.entries(SERVICES).map(([idx, s]) => (
              <button key={idx} disabled={!!initial} onClick={() => setServiceIdx(Number(idx))} style={{
                padding: "8px 14px", borderRadius: 50, border: `1.5px solid ${serviceIdx === Number(idx) ? s.colors.accent : "#E0E0E0"}`,
                background: serviceIdx === Number(idx) ? s.colors.bg : "#fff",
                color: serviceIdx === Number(idx) ? s.colors.accent : "#555",
                fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: 13,
                cursor: initial ? "default" : "pointer", opacity: initial && serviceIdx !== Number(idx) ? 0.35 : 1, transition: "all .15s"
              }}>
                {s.icon} {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quantity */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 600, color: "#888", letterSpacing: 1, textTransform: "uppercase" }}>
            Quantity {svc.unit !== "SMS" ? `(${svc.unit})` : ""}
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            {svc.quantities.map(q => (
              <button key={q} onClick={() => setQty(q)} style={{
                padding: "8px 14px", borderRadius: 50, border: `1.5px solid ${qty === q ? svc.colors.accent : "#E0E0E0"}`,
                background: qty === q ? svc.colors.bg : "#fff",
                color: qty === q ? svc.colors.accent : "#555",
                fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: 13, cursor: "pointer", transition: "all .15s"
              }}>
                {q === "U" ? "Unlimited" : `${q}${svc.unit === "SMS" ? "" : svc.unit === "min" ? " min" : svc.unit}`}
              </button>
            ))}
          </div>
        </div>

        {/* Validity (hidden for unlimited — auto = 30) */}
        {!isUnlimited && (
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 600, color: "#888", letterSpacing: 1, textTransform: "uppercase" }}>Validity (days)</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
              {VALIDITY_OPTIONS.map(v => (
                <button key={v} onClick={() => setValidity(v)} style={{
                  padding: "8px 14px", borderRadius: 50, border: `1.5px solid ${validity === v ? svc.colors.accent : "#E0E0E0"}`,
                  background: validity === v ? svc.colors.bg : "#fff",
                  color: validity === v ? svc.colors.accent : "#555",
                  fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: 13, cursor: "pointer", transition: "all .15s"
                }}>{v}d</button>
              ))}
            </div>
          </div>
        )}

        {isUnlimited && (
          <div style={{ marginBottom: 24, background: svc.colors.bg, borderRadius: 10, padding: "10px 14px", fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: svc.colors.accent }}>
            Unlimited plans are valid for 30 days.
          </div>
        )}

        <button
          disabled={!canSave}
          onClick={() => onSave({ idx: serviceIdx, qty, validity: isUnlimited ? 30 : validity })}
          style={{
            width: "100%", padding: "14px", borderRadius: 12, border: "none",
            background: canSave ? "#0D1B2A" : "#E0E0E0",
            color: canSave ? "#fff" : "#AAA",
            fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 15,
            cursor: canSave ? "pointer" : "not-allowed", transition: "all .2s"
          }}
        >
          {initial ? "Save changes" : "Add to pack"}
        </button>
      </div>
    </div>
  );
}

// ── Confirmation success view ─────────────────────────────────────────────
function ConfirmationView({ result, onReset }) {
  const { data } = result;
  return (
    <div style={{ textAlign: "center", padding: "32px 24px" }}>
      <div style={{ fontSize: 52, marginBottom: 12 }}>✅</div>
      <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: 26, color: "#0D1B2A", marginBottom: 6 }}>
        Package activated
      </div>
      <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "#888", marginBottom: 24 }}>
        Order ID: {data.orderId}
      </div>

      <div style={{ background: "#F2F4F8", borderRadius: 14, padding: "16px 18px", textAlign: "left", marginBottom: 16 }}>
        <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: "#999", letterSpacing: 1, textTransform: "uppercase", fontWeight: 600, marginBottom: 6 }}>Activated services</div>
        {data.provisioning.activatedServices.map((s, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: i < data.provisioning.activatedServices.length - 1 ? "1px solid #E5E8ED" : "none" }}>
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "#333" }}>{s.service}</span>
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "#666", fontWeight: 600 }}>{s.quantity === "U" ? "Unlimited" : s.quantity} · {s.validity}d</span>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <div style={{ flex: 1, background: "#EAF6EF", borderRadius: 12, padding: "12px", textAlign: "center" }}>
          <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, color: "#1A9C52", letterSpacing: 1, textTransform: "uppercase", fontWeight: 700 }}>Charged</div>
          <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: 20, color: "#1A9C52" }}>LKR {data.billing.chargedAmount}</div>
        </div>
        <div style={{ flex: 1, background: "#FDF4E8", borderRadius: 12, padding: "12px", textAlign: "center" }}>
          <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, color: "#C27A1A", letterSpacing: 1, textTransform: "uppercase", fontWeight: 700 }}>Saved</div>
          <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: 20, color: "#C27A1A" }}>LKR {data.pricing.savings}</div>
        </div>
      </div>

      <div style={{ fontFamily: "monospace", fontSize: 11, color: "#999", wordBreak: "break-all", marginBottom: 24 }}>
        {data.packageCode}
      </div>

      <button onClick={onReset} style={{
        width: "100%", padding: "14px", borderRadius: 14, border: "none",
        background: "#0D1B2A", color: "#fff",
        fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 15, cursor: "pointer"
      }}>
        Build another pack
      </button>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function FlexiPackApp() {
  const [items, setItems]           = useState([]);   // [{ idx, qty, validity }]
  const [modalState, setModalState] = useState(null); // null | {idx?, qty?, validity?, editIndex?}
  const [pricing, setPricing]       = useState(null);
  const [loading, setLoading]       = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmResult, setConfirmResult] = useState(null);
  const [error, setError]           = useState(null);
  const [apiOnline, setApiOnline]   = useState(null); // null=checking, true/false

  const requestRef = useRef(0);

  // ── Build services payload from items ────────────────────────────────────
  const buildServicesPayload = useCallback((list) => {
    const services = {};
    list.forEach(({ idx, qty, validity }) => {
      const svc = SERVICES[idx];
      services[svc.key] = qty;
      if (qty !== "U") services[svc.vKey] = validity;
    });
    return services;
  }, []);

  const debouncedItems = useDebounce(items, 350);

  // ── Health check on mount ─────────────────────────────────────────────────
  useEffect(() => {
    fetch(`${API_BASE}/health`)
      .then(r => r.ok ? setApiOnline(true) : setApiOnline(false))
      .catch(() => setApiOnline(false));
  }, []);

  // ── Fetch live pricing whenever items change ──────────────────────────────
  useEffect(() => {
    if (debouncedItems.length === 0) { setPricing(null); setError(null); return; }

    const myRequest = ++requestRef.current;
    setLoading(true);
    setError(null);

    fetch(`${API_BASE}/price`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ services: buildServicesPayload(debouncedItems) }),
    })
      .then(async r => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error || "Pricing failed");
        return json;
      })
      .then(json => {
        if (myRequest === requestRef.current) {
          setPricing(json.data);
          setApiOnline(true);
        }
      })
      .catch(err => {
        if (myRequest === requestRef.current) {
          setError(err.message);
          setApiOnline(prev => prev === false ? false : null);
          if (err.message.includes("fetch")) setApiOnline(false);
        }
      })
      .finally(() => {
        if (myRequest === requestRef.current) setLoading(false);
      });
  }, [debouncedItems, buildServicesPayload]);

  // ── Add / edit / remove items ──────────────────────────────────────────────
  const handleSaveItem = (entry) => {
    if (modalState?.editIndex !== undefined) {
      setItems(prev => prev.map((it, i) => i === modalState.editIndex ? entry : it));
    } else {
      setItems(prev => {
        // Replace existing entry for same service if present
        const filtered = prev.filter(it => it.idx !== entry.idx);
        return [...filtered, entry];
      });
    }
    setModalState(null);
  };

  const removeItem = (i) => setItems(prev => prev.filter((_, idx) => idx !== i));

  // ── Confirm & purchase ──────────────────────────────────────────────────────
  const handleConfirm = async () => {
    setConfirming(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ services: buildServicesPayload(items) }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.details || json.error || "Confirmation failed");
      setConfirmResult(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setConfirming(false);
    }
  };

  const handleReset = () => {
    setItems([]);
    setPricing(null);
    setConfirmResult(null);
    setError(null);
  };

  const usedServiceIndices = new Set(items.map(it => it.idx));
  const availableToAdd = Object.keys(SERVICES).map(Number).filter(idx => !usedServiceIndices.has(idx));

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Serif+Display&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #F2F4F8; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {modalState !== null && (
        <ServiceModal
          initial={modalState.editIndex !== undefined ? items[modalState.editIndex] : null}
          onSave={handleSaveItem}
          onClose={() => setModalState(null)}
        />
      )}

      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#0D1B2A 0%,#1A3050 100%)", padding: "24px 16px", display: "flex", flexDirection: "column", alignItems: "center" }}>

        {/* Header */}
        <div style={{ width: "100%", maxWidth: 540, marginBottom: 20, textAlign: "center" }}>
          <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: 36, color: "#FFFFFF", letterSpacing: "-0.5px", lineHeight: 1.1 }}>
            FlexiPack Builder
          </div>
          <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: "rgba(255,255,255,0.55)", marginTop: 6 }}>
            Build your perfect telecom pack — priced live
          </div>

          {/* API status pill */}
          <div style={{ marginTop: 12, display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.08)", borderRadius: 50, padding: "5px 12px" }}>
            <div style={{
              width: 7, height: 7, borderRadius: "50%",
              background: apiOnline === true ? "#3DD68C" : apiOnline === false ? "#E2536B" : "#F0B23D",
              animation: apiOnline === null ? "spin 1s linear infinite" : "none"
            }} />
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: "rgba(255,255,255,0.6)", fontWeight: 600 }}>
              {apiOnline === true ? "Live pricing connected" : apiOnline === false ? "API offline — start your backend on :3000" : "Connecting..."}
            </span>
          </div>
        </div>

        {/* Card */}
        <div style={{ width: "100%", maxWidth: 540, background: "#fff", borderRadius: 24, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.18)" }}>

          {confirmResult ? (
            <ConfirmationView result={confirmResult} onReset={handleReset} />
          ) : (
            <>
              {/* Items list */}
              <div style={{ padding: "24px 24px 0" }}>
                {items.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px 0 32px", color: "#BBBBBB", fontFamily: "'DM Sans',sans-serif", fontSize: 14 }}>
                    <div style={{ fontSize: 40, marginBottom: 10 }}>📦</div>
                    Your pack is empty — add your first service below
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 8 }}>
                    {items.map((item, idx) => {
                      const svc = SERVICES[item.idx];
                      const breakdownKey = ["anytimeData","nightData","appData","voiceMinutes","sms"][item.idx - 1];
                      const itemPrice = pricing?.pricing?.breakdown?.[breakdownKey];
                      return (
                        <div key={idx} style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          background: svc.colors.bg, borderRadius: 14, padding: "12px 16px",
                          border: `1px solid ${svc.colors.pill}`, animation: "fadeIn .25s ease"
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <span style={{ fontSize: 20 }}>{svc.icon}</span>
                            <div>
                              <div style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 14, color: svc.colors.accent }}>
                                {svc.label}
                              </div>
                              <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: "#888", marginTop: 1 }}>
                                {item.qty === "U" ? "Unlimited" : `${item.qty}${svc.unit === "SMS" ? "" : svc.unit === "min" ? " min" : svc.unit}`} · {item.validity}d
                              </div>
                            </div>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            {itemPrice !== undefined && (
                              <span style={{ fontFamily: "'DM Serif Display',serif", fontSize: 17, color: svc.colors.accent }}>
                                LKR {itemPrice}
                              </span>
                            )}
                            <button onClick={() => setModalState({ editIndex: idx })} style={{
                              background: "rgba(0,0,0,0.06)", border: "none", borderRadius: 50,
                              width: 26, height: 26, cursor: "pointer", color: "#888", fontSize: 12, lineHeight: "26px", textAlign: "center"
                            }}>✎</button>
                            <button onClick={() => removeItem(idx)} style={{
                              background: "rgba(0,0,0,0.06)", border: "none", borderRadius: 50,
                              width: 26, height: 26, cursor: "pointer", color: "#888", fontSize: 15, lineHeight: "26px", textAlign: "center"
                            }}>×</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Error message */}
              {error && (
                <div style={{ margin: "0 24px", padding: "10px 14px", background: "#FDEAEE", borderRadius: 10, fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: "#C2364A" }}>
                  {error}
                </div>
              )}

              {/* Pricing summary */}
              {items.length > 0 && (
                <div style={{ padding: "16px 24px 0" }}>
                  {pricing && (
                    <>
                      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "#999", marginBottom: 2 }}>
                        <span>Subtotal</span>
                        <span style={{ textDecoration: pricing.pricing.savingsVsLinear > 0 ? "line-through" : "none" }}>LKR {pricing.pricing.subtotal}</span>
                      </div>
                      {pricing.pricing.savingsVsLinear > 0 && (
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: "#3DAE6F", fontWeight: 700, background: "#EAF6EF", padding: "3px 10px", borderRadius: 50 }}>
                            Bundle pricing saved you LKR {Math.round(pricing.pricing.savingsVsLinear)}
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: "#888", fontWeight: 600 }}>TOTAL</span>
                    <span style={{ fontFamily: "'DM Serif Display',serif", fontSize: 32, color: "#0D1B2A", opacity: loading ? 0.4 : 1, transition: "opacity .15s" }}>
                      {pricing ? `LKR ${pricing.pricing.total}` : loading ? "···" : "—"}
                    </span>
                  </div>

                  {pricing?.packageCode && (
                    <div style={{ marginTop: 10, background: "#F2F4F8", borderRadius: 10, padding: "10px 14px", fontFamily: "monospace", fontSize: 12, color: "#555", wordBreak: "break-all" }}>
                      <span style={{ color: "#999", fontSize: 10, fontFamily: "'DM Sans',sans-serif", letterSpacing: 1, textTransform: "uppercase", fontWeight: 600 }}>Package code: </span>
                      {pricing.packageCode}
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 10 }}>
                {availableToAdd.length > 0 && (
                  <button onClick={() => setModalState({})} style={{
                    width: "100%", padding: "15px", borderRadius: 14, border: "2px dashed #CBD5E1",
                    background: "transparent", color: "#0D1B2A", fontFamily: "'DM Sans',sans-serif",
                    fontWeight: 700, fontSize: 15, cursor: "pointer", transition: "all .15s"
                  }}>
                    + Add service
                  </button>
                )}
                {items.length > 0 && (
                  <button
                    onClick={handleConfirm}
                    disabled={!pricing || loading || confirming || apiOnline === false}
                    style={{
                      width: "100%", padding: "15px", borderRadius: 14, border: "none",
                      background: (!pricing || loading || confirming || apiOnline === false) ? "#CBD5E1" : "#0D1B2A",
                      color: "#fff",
                      fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 15,
                      cursor: (!pricing || loading || confirming || apiOnline === false) ? "not-allowed" : "pointer",
                      transition: "all .2s"
                    }}
                  >
                    {confirming ? "Processing…" : "Confirm & purchase"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer note */}
        <div style={{ marginTop: 20, fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: "rgba(255,255,255,0.35)", textAlign: "center" }}>
          FlexiPack Builder · v2.0 · Connected to {API_BASE}
        </div>
      </div>
    </>
  );
}
