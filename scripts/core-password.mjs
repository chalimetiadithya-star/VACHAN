import { randomBytes, scryptSync } from "node:crypto";
const password = randomBytes(24).toString("base64url");
const salt = randomBytes(16).toString("hex");
console.log(
  "Shared core password (save securely and share privately with authorized members only):",
);
console.log(password);
console.log("CORE_PASSWORD_HASH (server environment only):");
console.log(salt + ":" + scryptSync(password, salt, 64).toString("hex"));
