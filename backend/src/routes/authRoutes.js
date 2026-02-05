import { Router } from "express";
import { validateBody } from "../middleware/validateBody.js";
import { createUser, verifyUser, issueJwt } from "../services/authService.js";

const router = Router();

router.post("/signup", validateBody(["email", "password", "name"]), async (req, res, next) => {
  try {
    const user = await createUser(req.body);
    const token = issueJwt(user);
    res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    next(error);
  }
});

router.post("/login", validateBody(["email", "password"]), async (req, res, next) => {
  try {
    const user = await verifyUser(req.body);
    const token = issueJwt(user);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    next(error);
  }
});

export default router;
