"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { BookOpen, Sparkles, Feather, Library, ArrowRight, Quote } from "lucide-react";

const THEMES = [
  "Action", "Romance", "Fantasy", "Horror",
  "Mystery", "Comedy", "Sci-Fi", "Politics",
  "Historical", "Drama", "Thriller", "Literary Fiction",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background overflow-hidden font-sans selection:bg-primary/20 selection:text-primary">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <BookOpen className="w-6 h-6" />
            <span className="font-serif font-bold text-2xl tracking-tight text-foreground">BookScope</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link href="/register" className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-6 transition-colors">
              Start Exploring
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-24 lg:pt-52 lg:pb-32 px-6">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/10 text-secondary border border-secondary/20 mb-8 text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              <span>Uncover the emotional DNA of your books</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-serif font-bold text-foreground leading-[1.1] mb-6">
              Discover the <span className="text-primary italic">Worlds</span> Hidden Inside Every Page.
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              BookScope peers beneath the surface of your favorite stories, analyzing text to reveal the delicate balance of themes—from sweeping romances to quiet tragedies.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register" className="inline-flex items-center justify-center rounded-md text-base font-medium bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:-translate-y-0.5 transition-all h-14 px-8 w-full sm:w-auto">
                Try BookScope Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <a href="#how-it-works" className="inline-flex items-center justify-center rounded-md text-base font-medium bg-transparent text-foreground hover:bg-muted transition-colors h-14 px-8 w-full sm:w-auto">
                See how it works
              </a>
            </div>
          </motion.div>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -z-10 pointer-events-none" />
      </section>

      {/* Themes Marquee */}
      <section className="py-12 border-y border-border/50 bg-card overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 mb-8 text-center">
          <p className="font-serif italic text-muted-foreground">Detecting 12 unique narrative threads</p>
        </div>
        <div className="flex gap-4 px-6 overflow-hidden relative">
          <motion.div
            animate={{ x: [0, -1000] }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            className="flex gap-4 whitespace-nowrap"
          >
            {[...THEMES, ...THEMES, ...THEMES].map((theme, i) => (
              <div key={i} className="px-6 py-3 rounded-full bg-background border border-border shadow-sm text-foreground font-medium text-lg">
                {theme}
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-serif font-bold mb-4">How it works</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">A touch of magic, a sprinkle of analysis. Unlocking a book&apos;s essence has never been simpler.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-[2px] bg-border border-dashed z-0" />
            {[
              { icon: Feather, step: "1", title: "Provide the Text", desc: "Paste a summary, a chapter, or upload an entire manuscript (PDF/EPUB).", color: "primary" },
              { icon: Library, step: "2", title: "We Read Between the Lines", desc: "Our cozy algorithm sifts through the words to weigh the emotional and narrative elements.", color: "secondary" },
              { icon: Sparkles, step: "3", title: "Discover the DNA", desc: "Receive a beautiful, detailed breakdown of the exact themes that make the story beat.", color: "primary" },
            ].map(({ icon: Icon, step, title, desc, color }) => (
              <div key={step} className="relative z-10 flex flex-col items-center text-center">
                <div className={`w-24 h-24 rounded-full bg-card border-2 border-${color}/20 flex items-center justify-center shadow-lg mb-6 text-${color}`}>
                  <Icon className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-bold font-serif mb-3">{step}. {title}</h3>
                <p className="text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof / Sample */}
      <section className="py-32 px-6 bg-card border-y border-border/50 relative overflow-hidden">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl lg:text-5xl font-serif font-bold mb-6">See a book&apos;s soul at a glance.</h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Don&apos;t just judge a book by its cover. See the exact percentage of romance, the lingering tension of a thriller, or the sprawling depths of fantasy before you even turn the first page.
            </p>
            <div className="bg-background p-6 rounded-2xl border border-border shadow-sm">
              <Quote className="w-8 h-8 text-primary/40 mb-4" />
              <p className="text-lg font-serif italic mb-4">&ldquo;BookScope told me exactly why I couldn&apos;t put down my latest read—it was secretly 40% thriller hiding in a historical drama!&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center text-secondary font-bold">EM</div>
                <div>
                  <p className="font-bold text-sm">Elara M.</p>
                  <p className="text-xs text-muted-foreground">Avid Reader</p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-secondary/10 rounded-3xl transform rotate-3" />
            <div className="bg-background rounded-3xl p-8 border border-border shadow-xl relative transform -rotate-2 hover:rotate-0 transition-transform duration-500">
              <div className="text-sm font-medium text-muted-foreground mb-6 uppercase tracking-wider">Sample Analysis: The Night Circus</div>
              <div className="space-y-6">
                {[
                  { name: "Fantasy", pct: 45, color: "bg-primary" },
                  { name: "Romance", pct: 25, color: "bg-secondary" },
                  { name: "Mystery", pct: 15, color: "bg-amber-600" },
                  { name: "Drama", pct: 15, color: "bg-rose-900" },
                ].map((item) => (
                  <div key={item.name}>
                    <div className="flex justify-between text-sm font-medium mb-2">
                      <span>{item.name}</span>
                      <span>{item.pct}%</span>
                    </div>
                    <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <BookOpen className="w-16 h-16 text-primary mx-auto mb-8" />
          <h2 className="text-4xl lg:text-6xl font-serif font-bold mb-6">Ready to open your first book?</h2>
          <p className="text-xl text-muted-foreground mb-10">
            Join thousands of readers discovering the hidden emotional worlds inside their libraries.
          </p>
          <Link href="/register" className="inline-flex items-center justify-center rounded-md text-lg font-medium bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-xl hover:-translate-y-1 transition-all h-16 px-10">
            Create Your Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/50 text-center text-muted-foreground">
        <p>© {new Date().getFullYear()} BookScope. Crafted for book lovers everywhere.</p>
      </footer>
    </div>
  );
}
