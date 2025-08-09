
import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, ArrowLeft, Save, Trash2, RefreshCw, Download, Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface RewriteEntry {
  id: string;
  createdAt: string;
  trigger: string;
  belief: string;
  emotion: string;
  intensityBefore: number;
  intensityAfter: number;
  evidenceFor: string;
  evidenceAgainst: string;
  distortions: string[];
  reframe: string;
  affirmation: string;
  microAction: string;
}

const DISTORTIONS = [
  "All-or-Nothing Thinking",
  "Overgeneralization",
  "Mental Filter",
  "Disqualifying the Positive",
  "Jumping to Conclusions",
  "Magnification/Minimization",
  "Emotional Reasoning",
  "Should Statements",
  "Labeling",
  "Personalization & Blame",
];

const STORAGE_KEY = "zenthera_rewrites_v1";
const fmtDate = (iso: string) => new Date(iso).toLocaleString();
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

function generateAffirmation(belief: string, emotion: string) {
  if (!belief.trim()) return "I choose a kinder, truer story about me.";
  const options = [
    `I release the old story that "${belief}" and welcome a wiser truth.`,
    `I meet ${emotion || "my feelings"} with compassion and choose progress over perfection.`,
    `Each breath rewires me: I am safe, capable, and growing beyond "${belief}".`,
    `I act as the version of me who no longer believes "${belief}".`,
  ];
  return options[belief.length % options.length];
}

export default function App() {
  const [step, setStep] = useState(0);
  const [entries, setEntries] = useState<RewriteEntry[]>([]);
  const [query, setQuery] = useState("");

  const [trigger, setTrigger] = useState("");
  const [belief, setBelief] = useState("");
  const [emotion, setEmotion] = useState("");
  const [intensityBefore, setIntensityBefore] = useState(60);
  const [intensityAfter, setIntensityAfter] = useState(20);
  const [evidenceFor, setEvidenceFor] = useState("");
  const [evidenceAgainst, setEvidenceAgainst] = useState("");
  const [distortions, setDistortions] = useState<string[]>([]);
  const [reframe, setReframe] = useState("");
  const [affirmation, setAffirmation] = useState("");
  const [microAction, setMicroAction] = useState("");

  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [session, setSession] = useState<any>(null);

  const supabase = useMemo(() => {
    try {
      const { createClient } = require("@supabase/supabase-js");
      const URL = import.meta.env.VITE_SUPABASE_URL || "https://imcillorffiqpwgzoeop.supabase.co";
      const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImltY2lsbG9yZmZpcXB3Z3pvZW9wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ3MDA1MjYsImV4cCI6MjA3MDI3NjUyNn0.04C5zSnLuqaKLRTGaYQodT_3Q3pDaBZvTEJ3tO7_oUc";
      return createClient(URL, KEY);
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      const { data: authListener } = await supabase.auth.onAuthStateChange((_evt, s) => setSession(s));
      return () => authListener?.subscription?.unsubscribe();
    })();
  }, [supabase]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setEntries(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    if (!supabase || !session?.user?.id) return;
    (async () => {
      const { data } = await supabase.from("rewrites").select("*").order("created_at", { ascending: false });
      if (Array.isArray(data)) {
        const cloud: RewriteEntry[] = data.map((d: any) => ({
          id: d.id,
          createdAt: d.created_at,
          trigger: d.trigger || "",
          belief: d.belief || "",
          emotion: d.emotion || "",
          intensityBefore: d.intensity_before ?? 0,
          intensityAfter: d.intensity_after ?? 0,
          evidenceFor: d.evidence_for || "",
          evidenceAgainst: d.evidence_against || "",
          distortions: d.distortions || [],
          reframe: d.reframe || "",
          affirmation: d.affirmation || "",
          microAction: d.micro_action || "",
        }));
        setEntries((prev) => {
          const map = new Map<string, RewriteEntry>();
          [...cloud, ...prev].forEach((e) => map.set(e.id, e));
          const merged = Array.from(map.values()).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); } catch {}
          return merged;
        });
      }
    })();
  }, [supabase, session?.user?.id]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch {}
  }, [entries]);

  const filtered = useMemo(() => {
    if (!query.trim()) return entries;
    const q = query.toLowerCase();
    return entries.filter((e) => (
      [e.trigger, e.belief, e.emotion, e.evidenceFor, e.evidenceAgainst, e.reframe, e.affirmation, e.microAction].join("\\n").toLowerCase().includes(q)
    ));
  }, [entries, query]);

  function resetForm() {
    setTrigger("");
    setBelief("");
    setEmotion("");
    setIntensityBefore(60);
    setIntensityAfter(20);
    setEvidenceFor("");
    setEvidenceAgainst("");
    setDistortions([]);
    setReframe("");
    setAffirmation("");
    setMicroAction("");
    setStep(0);
  }

  function toggleDistortion(d: string) {
    setDistortions((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  }

  function quickReframe() {
    const templates = [
      "A more balanced thought is…",
      "Even if part of me believes this, another part knows…",
      "If a friend felt this way, I would tell them…",
      "Given the full picture, a fairer view is…",
    ];
    setReframe(templates[(belief.length + distortions.length) % templates.length]);
    setAffirmation(generateAffirmation(belief, emotion));
  }

  async function saveEntry() {
    const entry: RewriteEntry = {
      id: uid(),
      createdAt: new Date().toISOString(),
      trigger,
      belief,
      emotion,
      intensityBefore,
      intensityAfter,
      evidenceFor,
      evidenceAgainst,
      distortions,
      reframe,
      affirmation,
      microAction,
    };
    setEntries((e) => [entry, ...e]);
    try {
      if (supabase && session?.user?.id) {
        await supabase.from("rewrites").insert({
          id: entry.id,
          user_id: session.user.id,
          created_at: entry.createdAt,
          trigger: entry.trigger,
          belief: entry.belief,
          emotion: entry.emotion,
          intensity_before: entry.intensityBefore,
          intensity_after: entry.intensityAfter,
          evidence_for: entry.evidenceFor,
          evidence_against: entry.evidenceAgainst,
          distortions: entry.distortions,
          reframe: entry.reframe,
          affirmation: entry.affirmation,
          micro_action: entry.microAction,
        });
      }
    } catch {}
    resetForm();
  }

  async function removeEntry(id: string) {
    setEntries((e) => e.filter((x) => x.id !== id));
    try {
      if (supabase && session?.user?.id) {
        await supabase.from("rewrites").delete().eq("id", id);
      }
    } catch {}
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `zenthera_rewrites_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function signInWithEmail() {
    if (!supabase) return;
    setSending(true);
    await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
    setSending(false);
    alert("Magic link sent. Check your email.");
  }

  async function signOut() {
    await supabase?.auth.signOut();
  }

  const steps = [
    { title: "1 · Spot the Story", body: (
      <div className="grid gap-4">
        <Input placeholder="Trigger (Where were you? What happened?)" value={trigger} onChange={(e) => setTrigger(e.target.value)} />
        <Textarea placeholder="Limiting belief (the exact sentence in your head)" value={belief} onChange={(e) => setBelief(e.target.value)} />
      </div>
    )},
    { title: "2 · Feel It, Don't Fear It", body: (
      <div className="grid gap-4">
        <Input placeholder="Main emotion (e.g., shame, fear, anger)" value={emotion} onChange={(e) => setEmotion(e.target.value)} />
        <div>
          <div className="mb-2 text-sm">Intensity before (0–100)</div>
          <input type="range" min={0} max={100} value={intensityBefore} onChange={(e) => setIntensityBefore(parseInt(e.target.value))} className="w-full" />
          <Progress value={intensityBefore} className="mt-2" />
        </div>
      </div>
    )},
    { title: "3 · Evidence Check", body: (
      <div className="grid gap-4">
        <Textarea placeholder="Evidence FOR this belief (be honest)" value={evidenceFor} onChange={(e) => setEvidenceFor(e.target.value)} />
        <Textarea placeholder="Evidence AGAINST this belief (the part you usually skip)" value={evidenceAgainst} onChange={(e) => setEvidenceAgainst(e.target.value)} />
      </div>
    )},
    { title: "4 · Name the Distortion", body: (
      <div className="flex flex-wrap gap-2">
        {DISTORTIONS.map((d) => (
          <Badge key={d} variant={distortions.includes(d) ? "default" : "secondary"} className="cursor-pointer" onClick={() => toggleDistortion(d)}>{d}</Badge>
        ))}
      </div>
    )},
    { title: "5 · Reframe With Compassion", body: (
      <div className="grid gap-4">
        <Textarea placeholder="A fair, balanced alternative thought" value={reframe} onChange={(e) => setReframe(e.target.value)} />
        <div className="flex gap-2">
          <Button variant="secondary" onClick={quickReframe}><RefreshCw className="mr-2 h-4 w-4" /> Quick suggest</Button>
          <Button variant="ghost" onClick={() => setIntensityAfter(Math.max(0, intensityBefore - 30))}>Set lower intensity</Button>
        </div>
        <div>
          <div className="mb-2 text-sm">Intensity after (0–100)</div>
          <input type="range" min={0} max={100} value={intensityAfter} onChange={(e) => setIntensityAfter(parseInt(e.target.value))} className="w-full" />
          <Progress value={intensityAfter} className="mt-2" />
        </div>
      </div>
    )},
    { title: "6 · Anchor It (Affirmation + Action)", body: (
      <div className="grid gap-4">
        <Textarea placeholder="Gentle affirmation that supports the new belief" value={affirmation} onChange={(e) => setAffirmation(e.target.value)} />
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setAffirmation(generateAffirmation(belief, emotion))}><Sparkles className="mr-2 h-4 w-4" /> Generate idea</Button>
        </div>
        <Input placeholder="One tiny action you can take in the next 24h" value={microAction} onChange={(e) => setMicroAction(e.target.value)} />
      </div>
    )},
    { title: "7 · Review & Save", body: (
      <div className="grid gap-3 text-sm">
        <SummaryRow label="Trigger" value={trigger} />
        <SummaryRow label="Belief" value={belief} />
        <SummaryRow label="Emotion" value={`${emotion} (${intensityBefore}/100 → ${intensityAfter}/100)`} />
        <SummaryRow label="Evidence For" value={evidenceFor} />
        <SummaryRow label="Evidence Against" value={evidenceAgainst} />
        <SummaryRow label="Distortions" value={distortions.join(", ") || "—"} />
        <SummaryRow label="Reframe" value={reframe} />
        <SummaryRow label="Affirmation" value={affirmation} />
        <SummaryRow label="Micro-Action" value={microAction} />
        <div className="pt-2 flex flex-wrap gap-2">
          <Button onClick={saveEntry} disabled={!belief.trim() || !reframe.trim()}><Save className="mr-2 h-4 w-4" /> Save rewrite</Button>
        </div>
      </div>
    )},
  ];

  const pct = Math.round(((step + 1) / steps.length) * 100);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-cream to-sand p-4 md:p-8">
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-[1fr_380px]">
        <Card className="shadow-xl border-moss/20">
          <CardHeader className="space-y-1 bg-cream/60 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-2xl font-semibold text-bark">
                <Sparkles className="h-6 w-6 text-moss" /> Zenthera · Belief Rewriter
              </div>
              <div className="flex items-center gap-2">
                {session ? (
                  <>
                    <span className="text-sm text-bark/70">Signed in</span>
                    <Button size="sm" variant="outline" onClick={signOut}>Sign out</Button>
                  </>
                ) : (
                  <div className="flex items-center gap-2">
                    <Input placeholder="email@you.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-48" />
                    <Button size="sm" onClick={signInWithEmail} disabled={sending}>{sending ? "Sending…" : "Get magic link"}</Button>
                  </div>
                )}
              </div>
            </div>
            <p className="text-sm text-bark/70">Gently retrain your inner voice using CBT-inspired prompts.</p>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <Progress value={pct} />
              <div className="mt-2 text-xs text-bark/70">Step {step + 1} of {steps.length} · {pct}%</div>
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="grid gap-4">
                <div className="text-xl font-semibold text-bark">{steps[step].title}</div>
                {steps[step].body}
              </motion.div>
            </AnimatePresence>
            <div className="mt-6 flex items-center justify-between">
              <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={resetForm}>
                  <RefreshCw className="mr-2 h-4 w-4" /> Reset
                </Button>
                {step < steps.length - 1 ? (
                  <Button onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))} className="bg-moss text-cream hover:bg-moss/90">
                    Next <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="grid gap-4">
          <Card className="shadow-xl border-moss/20">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-bark">
                <span>Saved Rewrites</span>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={exportJSON}><Download className="mr-2 h-4 w-4" /> Export JSON</Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-3 flex items-center gap-2">
                <Search className="h-4 w-4" />
                <Input placeholder="Search your rewrites" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <div className="grid gap-3">
                {filtered.length === 0 ? (
                  <div className="text-sm text-bark/70">No rewrites yet. Your first save will show here.</div>
                ) : (
                  filtered.map((e) => (
                    <Card key={e.id} className="border-sage/40 bg-cream/50">
                      <CardHeader className="py-3">
                        <div className="flex items-center justify-between">
                          <div className="font-medium text-bark">{e.reframe || e.affirmation || "Rewrite"}</div>
                          <div className="text-xs text-bark/60">{fmtDate(e.createdAt)}</div>
                        </div>
                      </CardHeader>
                      <CardContent className="grid gap-2 text-sm">
                        <div className="grid gap-1">
                          <span className="text-bark/70">Old belief</span>
                          <div className="rounded-xl bg-white/70 p-3">{e.belief}</div>
                        </div>
                        <div className="grid gap-1">
                          <span className="text-bark/70">New thought</span>
                          <div className="rounded-xl bg-white/70 p-3">{e.reframe}</div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {e.distortions.map((d) => (<Badge key={d} variant="secondary">{d}</Badge>))}
                        </div>
                        <div className="flex items-center justify-between text-xs text-bark/70">
                          <span>Intensity: {e.intensityBefore}/100 → {e.intensityAfter}/100</span>
                          <span>Emotion: {e.emotion || "—"}</span>
                        </div>
                        <div className="flex gap-2 pt-1">
                          <Button variant="outline" size="sm" onClick={() => {
                            setTrigger(e.trigger); setBelief(e.belief); setEmotion(e.emotion);
                            setIntensityBefore(e.intensityBefore); setIntensityAfter(e.intensityAfter);
                            setEvidenceFor(e.evidenceFor); setEvidenceAgainst(e.evidenceAgainst);
                            setDistortions(e.distortions); setReframe(e.reframe); setAffirmation(e.affirmation);
                            setMicroAction(e.microAction); setStep(0);
                          }}>
                            <Plus className="mr-2 h-4 w-4" /> Edit as new
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => removeEntry(e.id)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-xl border-moss/20 bg-sand/40">
            <CardHeader>
              <CardTitle className="text-bark">Get Weekly Rewires</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-bark/80 space-y-3">
              <p>Gentle, science-backed prompts to keep you aligned. Join the Zenthera list.</p>
              <form action="https://example.com/your-email-provider-form" method="post" className="flex gap-2">
                <Input required name="email" type="email" placeholder="email@you.com" className="flex-1" />
                <Button type="submit" className="bg-moss text-cream hover:bg-moss/90">Subscribe</Button>
              </form>
              <div className="text-xs">Share with a friend who'd love a softer inner voice.</div>
            </CardContent>
          </Card>
          <Card className="shadow-xl border-moss/20">
            <CardHeader>
              <CardTitle className="text-bark">How to use</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-bark/80 space-y-2">
              <p>Move step-by-step. Be honest on the evidence step. Pick the distortions that fit. Then craft a kinder, more accurate reframe and anchor it with a tiny action.</p>
              <p>Everything is stored locally and (when signed in) synced to your account. Export as JSON anytime.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid gap-1 rounded-2xl border border-sage/40 p-3 bg-cream/60">
      <div className="text-xs uppercase tracking-wide text-bark/70">{label}</div>
      <div className="text-sm leading-relaxed text-bark">{value || "—"}</div>
    </div>
  );
}
