import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { RequestWithUser } from "../types/types";
import {
  canCreateProduct,
  canDeleteProduct,
  canReadProduct,
  canUpdateProduct,
} from "../policies/inventory";

import products from "../data/inventory.json";

const router = Router();

router.get("/products/:id", authenticate, (req, res) => {
  const user = (req as RequestWithUser).user;

  const { id } = req.params;

  const product = products.find((product) => product.id === Number(id));

  if (!product) return res.status(404).json({ message: "product not found" });

  if (!canReadProduct(user))
    return res.status(403).json({ messsage: "Not Authorized" });

  res.send(product);
});

router.post("/products", authenticate, (req, res) => {
  const user = (req as RequestWithUser).user;

  const data = req.body;

  if (!data) return res.status(400).json({ message: "invalid request" });

  if (!canCreateProduct(user))
    return res.status(403).json({ message: "not authorized" });

  const newProduct = { id: products.length + 1, ...data };

  res.status(201).json(newProduct);
});

router.put("/products/:id", authenticate, (req, res) => {
  const user = (req as RequestWithUser).user;
  const data = req.body;
  const { id } = req.params;

  if (!data) return res.status(400).json({ message: "invalid request" });

  const product = products.find((product) => product.id === Number(id));

  if (!product) return res.status(404).json({ message: "product not found" });

  if (!canUpdateProduct(user))
    return res.status(403).json({ message: "not authorized" });

  const updatedProduct = { ...product, ...data };

  res.json(updatedProduct);
});

router.delete("/products/:id", authenticate, (req, res) => {
  const user = (req as RequestWithUser).user;
  const { id } = req.params;

  const product = products.find((product) => product.id === Number(id));

  if (!product) return res.status(404).json({ message: "product not found" });

  if (!canDeleteProduct(user))
    return res.status(403).json({ message: "not authorized" });

  res.json(product);
});

export default router;
