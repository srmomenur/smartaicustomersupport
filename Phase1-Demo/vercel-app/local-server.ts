import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import app from "./api/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const wrapper = express();
wrapper.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));
wrapper.use(app);

const port = Number(process.env.PORT ?? 3000);
wrapper.listen(port, () => console.log(`local server → http://localhost:${port}`));
