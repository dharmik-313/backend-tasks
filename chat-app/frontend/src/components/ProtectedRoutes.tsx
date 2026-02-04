import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router";
import { toast } from "sonner";

export default function ProtectedRoutes() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  if (isLoading) return <p>Loading...</p>;

  if (!user) {
    toast.error("Must be logged in to access");
    navigate("/login");
  }

  return (
    <div>
      <Outlet />
    </div>
  );
}
