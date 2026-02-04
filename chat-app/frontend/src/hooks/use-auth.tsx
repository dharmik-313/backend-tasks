import { AuthContext } from "@/context/AuthProvider";
import * as React from "react";

export function useAuth() {
  const authContext = React.useContext(AuthContext);

  if (!authContext) return null;

  return authContext;
}
