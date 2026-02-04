import passport from "passport";
import * as jwtStrategy from "passport-jwt";

import config from "../config/config";
import * as db from "../db/index";

const opts: jwtStrategy.StrategyOptionsWithoutRequest = {
  jwtFromRequest: jwtStrategy.ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: config.jwt_secret,
};

passport.use(
  new jwtStrategy.Strategy(opts, async (paylod, done) => {
    try {
      const id = paylod.sub;
      const user = paylod.user;

      if (!id) return done(null, false);

      // const result = await db.query(
      //   "SELECT id, username, email FROM users WHERE id = $1",
      //   [id]
      // );

      // if (!result.rowCount) return done(null, false);

      done(null, { ...user, id });
    } catch (error) {
      done(error, false);
    }
  })
);

export default passport;
