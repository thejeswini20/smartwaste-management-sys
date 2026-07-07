import { useState, type FormEvent } from "react";
import axios from "axios";
import { Navigate } from "react-router-dom";
import { Leaf } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ConnectionBanner } from "../components/ConnectionBanner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";

export function LoginPage() {
  const { token, login } = useAuth();
  const { toast } = useToast();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);

  if (token) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(username, password);
      toast("Signed in successfully");
    } catch (err) {
      if (axios.isAxiosError(err) && !err.response) {
        toast("Cannot reach the server. Start MongoDB and run the API (see banner).", "destructive");
      } else {
        toast("Invalid username or password", "destructive");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <ConnectionBanner />
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-card">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Leaf className="h-7 w-7" />
          </div>
          <CardTitle>Smart Waste Collection</CardTitle>
          <CardDescription>Sign in to access the operations dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="user"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Username
              </label>
              <Input
                id="user"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label
                htmlFor="pass"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Password
              </label>
              <Input
                id="pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </Button>
            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              Demo:{" "}
              <code className="rounded bg-slate-100 px-1 dark:bg-slate-800 dark:text-slate-200">admin</code>{" "}
              /{" "}
              <code className="rounded bg-slate-100 px-1 dark:bg-slate-800 dark:text-slate-200">admin123</code>
            </p>
          </form>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
