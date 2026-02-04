import { Project, User } from "../types/types";

export function canCreateProject(user: User) {
  return (
    user.role === "admin" || (user.role === "manager" && user.dept === "it")
  );
}

export function canReadProject(user: User, project: Project) {
  return (
    user.role === "admin" ||
    (user.role === "manager" && user.dept === "it") ||
    (user.role === "intern" && user.dept === "it" && user.id === project.dev)
  );
}

export function canUpdateProject(user: User, project: Project) {
  return (
    user.role === "admin" ||
    (user.role === "manager" && user.dept === "it") ||
    (user.role === "intern" && user.dept === "it" && user.id === project.dev)
  );
}

export function canDeleteProject(user: User, project: Project) {
  return (
    user.role === "admin" ||
    (user.role === "manager" && user.dept === "it" && user.id === project.dev)
  );
}
