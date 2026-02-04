import passport from "../auth/passport";

export const authHandler = passport.authenticate("jwt", { session: false });
