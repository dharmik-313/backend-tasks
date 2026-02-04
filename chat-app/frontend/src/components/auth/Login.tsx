import React, { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    try {
      e.preventDefault();
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
          credentials: "include",
        },
      );
      const json = await res.json();

      if (!json.success) throw new Error(json.message);

      localStorage.setItem("jwt", json.data.token);
      setUser(json.data.user);

      toast.success("Logged in successfully");
      navigate("/");
    } catch (error) {
      console.error(error);
      toast.error((error as Error).message);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
          <MessageSquare className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Log in to ChatsApp
        </h1>
        <p className="text-muted-foreground">Welcome to ChatsApp</p>
      </div>

      <form className="space-y-4" onSubmit={handleLogin}>
        <div className="bg-card rounded-lg p-6 border border-border">
          <h2 className="text-lg font-semibold text-foreground mb-4">Login</h2>
          <div className="space-y-4">
            <Input
              type="text"
              placeholder="Enter Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-background border-border text-foreground"
              autoFocus
            />
            <Input
              type="password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-background border-border text-foreground"
            />
          </div>
        </div>
        <div className="flex">
          <Button
            type="submit"
            className="flex-1"
            disabled={!email.trim() || !password.trim()}
          >
            Log In
          </Button>
        </div>
      </form>
      <p className="mt-2 text-center text-muted-foreground">
        Dont have an account?{" "}
        <Link to="/register" className="text-primary">
          Register
        </Link>
      </p>
    </div>
  );
}
