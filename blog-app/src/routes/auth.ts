import { NextFunction, Request, Response, Router } from "express";
import {
  forgotPassword,
  login,
  register,
  resetPassword,
} from "../controllers/auth.controller";
import passport from "../auth/passport";

const router = Router();

const middleware = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate(
    "jwt",
    function (err: any, user: any, _info: any, _status: any) {
      if (err) {
        return next(err);
      }
      if (!user) {
        return next();
      }
      res.redirect("/ping");
    },
  )(req, res, next);
};

// TODO: middleware
router.post("/register", middleware, register);
router.post("/login", middleware, login);
// router.get(
//   "/logout",
//   passport.authenticate("jwt", { session: false, successRedirect: "/ping" }),
//   logout
// );

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
