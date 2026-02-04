type Role = "admin" | "editor" | "user";
type Permission = "read" | "write" | null;

declare interface User {
  id: string;
  role: Role;
  permissions: {
    blogs: Permission;
    comments: Permission;
    likes: Permission;
  };
}
