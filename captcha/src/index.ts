import { serve, redis } from "bun";
import index from "./index.html";
import users from "./data/users.json";
import { AppError, LoginError, ValidationError } from "./lib/errors";

const server = serve({
  routes: {
    "/*": index,

    "/api/login": {
      async POST(req) {
        const { email, password, token } = await req.json();
        const ip = server.requestIP(req);

        if (!ip) throw new ValidationError("Unknown Client");

        const key = `attempts:${ip.address}`;
        const attempts = await redis.get(key);
        const captcha_threshold = Number(Bun.env.CAPTCHA_THRESHOLD) || 5;

        if (Number(attempts) >= captcha_threshold) {
          if (!token) throw new LoginError("Invalid Captcha", 400, true);

          const captchaParams = new URLSearchParams({
            secret: process.env.CAPTCHA_SECRET_KEY!,
            response: token,
          });
          const verifyURL = `https://www.google.com/recaptcha/api/siteverify?${captchaParams}`;
          const res = await fetch(verifyURL, {
            method: "POST",
          });
          const json = await res.json();

          if (!json.success) throw new LoginError("Invalid Captcha", 400, true);
        }

        const user = users.find(
          (user) => user.email === email && user.password === password,
        );

        if (!user) {
          const count = await redis.incr(key);
          if (count === 1) await redis.expire(key, 60 * 60);

          throw new LoginError(
            "Invalid email or password",
            400,
            count >= captcha_threshold,
          );
        }

        await redis.del(key);

        return Response.json({
          success: true,
          message: "Successfully Logged In",
          data: { user },
        });
      },
    },
  },

  error(error) {
    const status = (error as AppError).statusCode ?? 500;
    return Response.json(
      {
        ...error,
        success: false,
        data: null,
        message: error.message,
      },
      { status },
    );
  },

  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
