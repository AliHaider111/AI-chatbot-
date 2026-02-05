import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validateBody.js";
import { issueChatbotToken } from "../services/tokenService.js";
import {
  appendMessage,
  getOrCreateSession,
  listMessages,
  sendToAiService
} from "../services/chatService.js";

const router = Router();

router.post("/token", requireAuth, (req, res) => {
  const token = issueChatbotToken(req.user);
  res.json({ token, expiresIn: 900 });
});

router.post("/chat", requireAuth, validateBody(["message"]), async (req, res, next) => {
  try {
    const session = getOrCreateSession(req.body.sessionId, req.user);
    appendMessage(session, { role: "user", content: req.body.message });

    const aiResponse = await sendToAiService({
      sessionId: session.id,
      user: req.user,
      message: req.body.message
    });

    appendMessage(session, { role: "assistant", content: aiResponse.reply });
    res.json({ sessionId: session.id, reply: aiResponse.reply, status: aiResponse.status });
  } catch (error) {
    next(error);
  }
});

router.get("/messages", requireAuth, (req, res, next) => {
  try {
    const sessionId = req.query.sessionId;
    if (!sessionId) {
      throw { status: 400, message: "sessionId is required" };
    }
    const session = getOrCreateSession(sessionId, req.user);
    res.json({ sessionId: session.id, messages: listMessages(session) });
  } catch (error) {
    next(error);
  }
});

export default router;
