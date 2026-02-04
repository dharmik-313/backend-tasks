import { User } from "../types/types";

export function canCreateProduct(user: User) {
  return (
    user.role === "admin" ||
    (user.role === "manager" && user.dept === "hardware")
  );
}

export function canReadProduct(user: User) {
  return (
    user.role === "admin" ||
    (user.role === "manager" && user.dept === "hardware") ||
    (user.role === "intern" && user.dept === "hardware")
  );
}

export function canUpdateProduct(user: User) {
  return (
    user.role === "admin" ||
    (user.role === "manager" && user.dept === "hardware")
  );
}

export function canDeleteProduct(user: User) {
  return user.role === "admin";
}
