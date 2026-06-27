"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen, Sparkles, UploadCloud, RotateCcw,
  FileText, History, Settings, LogOut, ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { analyzeFile, analyzeText, clearAuthToken } from "@/lib/api";

type ResultData = { name: string; pct: number; color: string }[];

const RESULT_SETS: ResultData[] = [
  [
    { name: "Fantasy",  pct: 34, color: "hsl(10 44% 56%)" },
    { name: "Romance",  pct: 28, color: "hsl(135 10% 56%)" },
    { name: "Drama",    pct: 15, color: "hsl(35 60% 65%)" },
    { name: "Mystery",  pct: 10, color: "hsl(330 30% 60%)" },
    { name: "Comedy",   pct:  7, color: "hsl(200 30% 50%)" },
    { name: "Action",   pct:  6, color: "hsl(35 15% 55%)" },
  ],
  [
    { name: "Thriller",   pct: 31, color: "hsl(10 44% 56%)" },
    { name: "Historical", pct: 25, color: "hsl(135 10% 56%)" },
    { name: "Mystery",    pct: 20, color: "hsl(35 60% 65%)" },
    { name: "Drama",      pct: 14, color: "hsl(330 30% 60%)" },
    { name: "Politics",   pct:  7, color: "hsl(200 30% 50%)" },
    { name: "Action",     pct:  3, color: "hsl(35 15% 55%)" },
  ],
  [
    { name: "Sci-Fi",   pct: 40, color: "hsl(10 44% 56%)" },
    { name: "Action",   pct: 22, color: "hsl(135 10% 56%)" },
    { name: "Drama",    pct: 12, color: "hsl(35 60% 65%)" },
    { name: "Mystery",  pct: 11, color: "hsl(330 30% 60%)" },
    { name: "Romance",  pct:  9, color: "hsl(200 30% 50%)" },
    { name: "Comedy",   pct:  6, color: "hsl(35 15% 55%)" },
  ],
];

const RECENT_ANALYSES = [
  { title: "The Name of the Wind", topTheme: "Fantasy",  pct: 34 },
  { title: "Gone Girl",            topTheme: "Thriller", pct: 31 },
  { title: "Project Hail Mary",    topTheme: "Sci-Fi",   pct: 40 },
];

const MOOD_SUMMARIES: Record<string, string> = {
  Fantasy:  "wonder and magic",
  Thriller: "tension and suspense",
  "Sci-Fi": "futuristic exploration",
  Romance:  "warmth and longing",
  Drama:    "emotional depth",
  Mystery:  "intrigue and curiosity",
};

export default function DashboardPage() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"input" | "loading" | "results">("input");
  const [results, setResults] = useState<ResultData>(RESULT_SETS[0]);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setError("");
    setStatus("loading");

    try {
      const response = await analyzeText(text);
      const mapped = Object.entries(response.percentages)
        .map(([name, pct], index) => ({
          name,
          pct: Number(pct.toFixed(2)),
          color: ["hsl(10 44% 56%)", "hsl(135 10% 56%)", "hsl(35 60% 65%)", "hsl(330 30% 60%)", "hsl(200 30% 50%)", "hsl(35 15% 55%)"][index % 6],
        }))
        .sort((a, b) => b.pct - a.pct);
      setResults(mapped);
      setStatus("results");
    } catch (err) {
      setStatus("input");
      setError(err instanceof Error ? err.message : "Unable to analyze this text right now.");
    }
  };

  const handleFileUpload = async (file: File | null) => {
    if (!file) return;
    setSelectedFile(file);
    setError("");
    setStatus("loading");

    try {
      const response = await analyzeFile(file);
      const mapped = Object.entries(response.percentages)
        .map(([name, pct], index) => ({
          name,
          pct: Number(pct.toFixed(2)),
          color: ["hsl(10 44% 56%)", "hsl(135 10% 56%)", "hsl(35 60% 65%)", "hsl(330 30% 60%)", "hsl(200 30% 50%)", "hsl(35 15% 55%)"][index % 6],
        }))
        .sort((a, b) => b.pct - a.pct);
      setResults(mapped);
      setStatus("results");
    } catch (err) {
      setStatus("input");
      setError(err instanceof Error ? err.message : "Unable to analyze this file right now.");
    }
  };

  const handleReset = () => {
    setText("");
    setSelectedFile(null);
    setError("");
    setStatus("input");
  };

  const handleSignOut = () => {
    clearAuthToken();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-72 bg-card border-r border-border hidden md:flex flex-col">
        <div className="p-6 border-b border-border">
          <Link href="/" className="flex items-center gap-2 text-primary">
            <BookOpen className="w-6 h-6" />
            <span className="font-serif font-bold text-xl text-foreground">BookScope</span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-8">
          <div>
            <h3 className="text-sm font-serif font-bold text-muted-foreground uppercase tracking-wider mb-4 px-2 flex items-center gap-2">
              <History className="w-4 h-4" /> Recent Analyses
            </h3>
            <div className="space-y-2">
              {RECENT_ANALYSES.map((item, i) => (
                <button
                  key={i}
                  className="w-full text-left p-3 rounded-lg hover:bg-muted transition-colors group flex flex-col gap-1"
                >
                  <span className="font-medium text-sm group-hover:text-primary transition-colors">{item.title}</span>
                  <span className="text-xs text-muted-foreground flex items-center justify-between">
                    {item.topTheme} • {item.pct}%
                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-border space-y-2">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground">
            <Settings className="w-4 h-4 mr-2" /> Settings
          </Button>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={handleSignOut}>
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden h-screen">
        {/* Mobile Header */}
        <header className="md:hidden p-4 border-b border-border bg-card flex justify-between items-center z-10">
          <div className="flex items-center gap-2 text-primary">
            <BookOpen className="w-5 h-5" />
            <span className="font-serif font-bold text-lg text-foreground">BookScope</span>
          </div>
          <Button variant="ghost" size="icon">
            <History className="w-5 h-5" />
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-12 relative z-0">
          <div className="max-w-4xl mx-auto">
            <AnimatePresence mode="wait">
              {status === "input" && (
                <motion.div
                  key="input"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div>
                    <h1 className="text-3xl font-serif font-bold mb-2">Analyze a New Book</h1>
                    <p className="text-muted-foreground">Paste text or upload a file to uncover its themes.</p>
                  </div>

                  <div className="grid gap-6">
                    <div className="relative">
                      <Textarea
                        placeholder="Once upon a time..."
                        className="min-h-[300px] resize-none bg-card border-border text-base p-6 font-serif shadow-inner focus-visible:ring-primary/20"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        data-testid="input-text"
                      />
                      <div className="absolute bottom-4 right-4 text-xs text-muted-foreground bg-background/80 px-2 py-1 rounded backdrop-blur-sm">
                        {text.length} chars
                      </div>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-dashed border-border" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground font-serif tracking-widest">Or</span>
                      </div>
                    </div>

                    <label className="border-2 border-dashed border-border rounded-xl p-10 text-center hover:bg-muted/50 transition-colors cursor-pointer flex flex-col items-center gap-3">
                      <input
                        type="file"
                        accept=".pdf,.epub,.txt"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e.target.files?.[0] ?? null)}
                      />
                      <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <span className="font-serif font-medium text-lg">Upload Manuscript</span>
                      <span className="text-sm text-muted-foreground">{selectedFile ? selectedFile.name : "PDF, EPUB, or TXT up to 50MB"}</span>
                    </label>

                    {error ? <p className="text-sm text-destructive">{error}</p> : null}

                    <div className="pt-4 flex justify-end">
                      <Button
                        size="lg"
                        className="w-full md:w-auto h-14 px-10 text-lg shadow-lg"
                        onClick={handleAnalyze}
                        disabled={!text.trim()}
                        data-testid="button-analyze"
                      >
                        <Sparkles className="w-5 h-5 mr-2" />
                        Analyze Themes
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}

              {status === "loading" && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center min-h-[60vh] text-center"
                >
                  <motion.div
                    animate={{ rotateY: [0, 180, 360] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-8"
                  >
                    <BookOpen className="w-8 h-8" />
                  </motion.div>
                  <h2 className="text-2xl font-serif font-bold mb-2">Reading the leaves...</h2>
                  <p className="text-muted-foreground">Uncovering the emotional DNA of your text.</p>
                </motion.div>
              )}

              {status === "results" && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-12"
                >
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-primary font-medium text-sm mb-2">
                        <Sparkles className="w-4 h-4" /> Analysis Complete
                      </div>
                      <h1 className="text-3xl font-serif font-bold">Theme Breakdown</h1>
                    </div>
                    <Button variant="outline" onClick={handleReset} data-testid="button-reset">
                      <RotateCcw className="w-4 h-4 mr-2" /> Analyze Another
                    </Button>
                  </div>

                  {/* Top Badges */}
                  <div className="flex flex-wrap gap-3">
                    {results.slice(0, 3).map((theme, i) => (
                      <div
                        key={i}
                        className={`px-4 py-2 rounded-full border flex items-center gap-2 ${i === 0 ? "bg-primary/10 border-primary/20 text-primary font-bold shadow-sm" : "bg-card border-border text-foreground font-medium"}`}
                      >
                        {i === 0 && <span className="w-2 h-2 rounded-full bg-primary" />}
                        {theme.name} <span className="opacity-60 font-normal">{theme.pct}%</span>
                      </div>
                    ))}
                  </div>

                  <div className="grid md:grid-cols-2 gap-12 items-center">
                    {/* Donut Chart */}
                    <div className="h-[350px] w-full relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={results}
                            cx="50%"
                            cy="50%"
                            innerRadius={90}
                            outerRadius={130}
                            paddingAngle={5}
                            dataKey="pct"
                            stroke="none"
                          >
                            {results.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "hsl(30 100% 99%)",
                              borderRadius: "8px",
                              border: "1px solid hsl(35 28% 86%)",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-4xl font-serif font-bold text-foreground">{results[0].pct}%</span>
                        <span className="text-sm text-muted-foreground uppercase tracking-widest">{results[0].name}</span>
                      </div>
                    </div>

                    {/* Bars + Mood */}
                    <div className="space-y-6">
                      <div className="bg-muted/50 p-6 rounded-2xl border border-border/50 mb-8">
                        <h3 className="font-serif font-bold text-lg mb-2 flex items-center gap-2">
                          <FileText className="w-5 h-5 text-primary" /> Mood Summary
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">
                          This text is predominantly driven by <strong className="text-foreground">{results[0].name.toLowerCase()}</strong> elements, supported heavily by <strong className="text-foreground">{results[1].name.toLowerCase()}</strong> undertones. It evokes a strong sense of {MOOD_SUMMARIES[results[0].name] ?? "narrative depth"} while maintaining emotional depth through its secondary themes.
                        </p>
                      </div>

                      <div className="space-y-4">
                        {results.map((theme, i) => (
                          <div key={i}>
                            <div className="flex justify-between text-sm font-medium mb-1">
                              <span>{theme.name}</span>
                              <span className="text-muted-foreground">{theme.pct}%</span>
                            </div>
                            <div className="w-full h-4 bg-muted rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${theme.pct}%` }}
                                transition={{ duration: 1, delay: i * 0.1, ease: "easeOut" }}
                                className="h-full rounded-full"
                                style={{ backgroundColor: theme.color }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
