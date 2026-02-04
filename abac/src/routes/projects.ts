import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { RequestWithUser } from "../types/types";
import {
  canCreateProject,
  canDeleteProject,
  canReadProject,
  canUpdateProject,
} from "../policies/projects";

import projects from "../data/projects.json";

const router = Router();

router.get("/projects/:id", authenticate, (req, res) => {
  const user = (req as RequestWithUser).user;

  const { id } = req.params;

  const project = projects.find((project) => project.id === Number(id));

  if (!project) return res.status(404).json({ message: "project not found" });

  if (!canReadProject(user, project))
    return res.status(403).json({ messsage: "Not Authorized" });

  res.send(project);
});

router.post("/projects", authenticate, (req, res) => {
  const user = (req as RequestWithUser).user;

  const data = req.body;

  if (!data) return res.status(400).json({ message: "invalid request" });

  if (!canCreateProject(user))
    return res.status(403).json({ message: "not authorized" });

  const newProject = { id: projects.length + 1, ...data };

  res.status(201).json(newProject);
});

router.put("/projects/:id", authenticate, (req, res) => {
  const user = (req as RequestWithUser).user;
  const data = req.body;
  const { id } = req.params;

  if (!data) return res.status(400).json({ message: "invalid request" });

  const project = projects.find((project) => project.id === Number(id));

  if (!project) return res.status(404).json({ message: "project not found" });

  if (!canUpdateProject(user, project))
    return res.status(403).json({ message: "not authorized" });

  const updatedProject = { ...project, ...data };

  res.json(updatedProject);
});

router.delete("/projects/:id", authenticate, (req, res) => {
  const user = (req as RequestWithUser).user;
  const { id } = req.params;

  const project = projects.find((project) => project.id === Number(id));

  if (!project) return res.status(404).json({ message: "project not found" });

  if (!canDeleteProject(user, project))
    return res.status(403).json({ message: "not authorized" });

  res.json(project);
});

export default router;
