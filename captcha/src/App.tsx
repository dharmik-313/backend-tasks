import "./index.css";

import { LoginForm } from "./components/login-form";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router";
import type ReCAPTCHA from "react-google-recaptcha";

export function App() {
  const [showCaptcha, setShowCaptcha] = useState(false);
  const captchaRef = useRef<ReCAPTCHA | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;
    try {
      const formData = new FormData(form);

      const email = formData.get("email") as string;
      const password = formData.get("password") as string;
      const token = formData.get("g-recaptcha-response") as string;

      if (showCaptcha && !token) throw new Error("Invalid Captcha");

      const url = new URL("/api/login", location.href);
      const res = await fetch(url, {
        method: "POST",
        body: JSON.stringify({ email, password, token }),
      });
      const json = await res.json();

      if (json.showCaptcha) setShowCaptcha(true);
      else setShowCaptcha(false);

      if (!json.success) throw new Error(json.message);

      form.reset();
      navigate("/success");
    } catch (e) {
      if (process.env.NODE_ENV !== "production") console.error(e);
      toast.error((e as Error).message || "Internal Server Error");
      if (captchaRef.current?.getValue()) captchaRef.current?.reset();
    }
  };

  return (
    <div className="w-full max-w-sm">
      <LoginForm
        handleSubmit={handleSubmit}
        captcha={showCaptcha}
        ref={captchaRef}
      />
    </div>
  );
}

export default App;
