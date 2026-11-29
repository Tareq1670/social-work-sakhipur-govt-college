"use client";

import { useRouter } from "next/navigation";
import { Button, Input } from "@heroui/react";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Eye, EyeOff } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleVisibility = () => setIsVisible(!isVisible);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error: signInError } = await authClient.signIn.email({
      email,
      password,
    });
    setLoading(false);
    if (signInError) {
      setError(signInError.message || "Sign in failed. Please try again.");
      return;
    }
    router.push("/");
  };

  return (
    <form
      onSubmit={onSubmit}
      className="w-full max-w-sm space-y-4 rounded-2xl border border-separator bg-card p-6 shadow-sm"
    >
      <div>
        <h1 className="text-2xl font-bold">Login</h1>
        <p className="text-sm text-muted">Welcome back to Social Work Dept.</p>
      </div>
      <Input
        type="email"
        label="Email"
        placeholder="you@example.com"
        isRequired
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Input
        type={isVisible ? "text" : "password"}
        label="Password"
        placeholder="Enter your password"
        isRequired
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        endContent={
          <button
            className="focus:outline-none cursor-pointer"
            type="button"
            onClick={toggleVisibility}
            aria-label={isVisible ? "Hide password" : "Show password"}
          >
            {isVisible ? (
              <EyeOff className="h-4 w-4 text-default-400" />
            ) : (
              <Eye className="h-4 w-4 text-default-400" />
            )}
          </button>
        }
      />
      {error && <p className="text-sm text-danger">{error}</p>}
      <Button
        type="submit"
        variant="primary"
        className="w-full"
        isLoading={loading}
      >
        Login
      </Button>
    </form>
  );
}