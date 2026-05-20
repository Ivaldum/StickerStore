import { Router } from "express";
import jwt from "jsonwebtoken";
import type { Request, Response } from "express";

const router = Router();

// POST /auth/login
router.post("/login", (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (
    email    !== process.env.ADMIN_EMAIL ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    res.status(401).json({ error: "Credenciales incorrectas" });
    return;
  }

  const token = jwt.sign(
    { email },
    process.env.JWT_SECRET!,
    { expiresIn: "24h" }
  );

  res.json({ token });
});

export default router;
