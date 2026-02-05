import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { dataStore } from "./dataStore.js";

export const createUser = async ({ email, password, name }) => {
  if (dataStore.users.has(email)) {
    throw { status: 409, message: "User already exists" };
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: `user_${Date.now()}`,
    email,
    name,
    passwordHash
  };
  dataStore.users.set(email, user);
  return user;
};

export const verifyUser = async ({ email, password }) => {
  const user = dataStore.users.get(email);
  if (!user) {
    throw { status: 401, message: "Invalid credentials" };
  }
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    throw { status: 401, message: "Invalid credentials" };
  }
  return user;
};

export const issueJwt = (user) => {
  const payload = { sub: user.id, email: user.email, name: user.name };
  return jwt.sign(payload, process.env.JWT_SECRET || "dev-secret", {
    expiresIn: "6h"
  });
};
