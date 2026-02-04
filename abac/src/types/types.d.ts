import { Request } from "express";

export interface User {
  id: number;
  email: string;
  role: "admin" | "manager" | "intern";
  dept: "it" | "hardware";
}

export interface Project {
  id: number;
  name: string;
  description: string;
  language: string;
  dev: number;
}

export interface Product {
  id: number;
  type: string;
  brand: string;
  model: string;
  quantity: number;
}

export interface RequestWithUser extends Request {
  user: User;
}
