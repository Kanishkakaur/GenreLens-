"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearAuthToken, registerUser, saveAuthToken } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await registerUser(email, password, fullName);
      saveAuthToken(response.access_token);
      router.push("/dashboard");
    } catch (err) {
      clearAuthToken();
      setError(err instanceof Error ? err.message : "Unable to create your account right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <Link href="/" className="flex items-center gap-2 text-primary mb-10 hover:opacity-80 transition-opacity z-10">
        <BookOpen className="w-8 h-8" />
        <span className="font-serif font-bold text-3xl text-foreground">BookScope</span>
      </Link>

      <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-xl p-8 z-10 relative">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif font-bold mb-2">Join the Library</h1>
          <p className="text-muted-foreground">Create your account to start analyzing books.</p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="name" className="font-serif text-base">Full Name</Label>
            <Input
              id="name"
              type="text"
              placeholder="Jane Austen"
              required
              className="bg-background h-12"
              data-testid="input-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="font-serif text-base">Email address</Label>
            <Input
              id="email"
              type="email"
              placeholder="reader@library.com"
              required
              className="bg-background h-12"
              data-testid="input-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="font-serif text-base">Password</Label>
            <Input
              id="password"
              type="password"
              required
              className="bg-background h-12"
              data-testid="input-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-password" className="font-serif text-base">Confirm Password</Label>
            <Input
              id="confirm-password"
              type="password"
              required
              className="bg-background h-12"
              data-testid="input-confirm-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button type="submit" className="w-full h-12 text-lg" data-testid="button-register" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary font-medium hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
