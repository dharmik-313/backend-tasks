import passport from "passport";
import * as passportStrategy from "passport-local";
import * as db from "../db/database";
import bcrypt from "bcrypt";

passport.use(
  new passportStrategy.Strategy(
    { usernameField: "email" },
    async (email, password, done) => {
      try {
        if (!email) return done(null, false);

        const result = await db.query("SELECT * from users WHERE email = $1", [
          email,
        ]);

        if (!result.rowCount)
          return done(null, false, {
            message: "Invalid username or password.",
          });

        const match = await bcrypt.compare(
          password,
          result.rows[0].password_hash,
        );

        if (!match)
          return done(null, false, { message: "Invalid username or password" });

        return done(null, result.rows[0]);
      } catch (error) {
        return done(error);
      }
    },
  ),
);

passport.serializeUser((user: any, done) => {
  done(null, { id: user.id, username: user.username, email: user.email });
});

passport.deserializeUser((user, done) => {
  done(null, user!);
});

export default passport;
