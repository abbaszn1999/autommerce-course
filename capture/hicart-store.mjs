// Own tiny id store for the hicart projects (does not touch the shared .auth/lesson-project.json).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
const FILE = "capture/files/hicart/ids.json";
export const loadProject = () => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {});
export const saveProject = (data) => writeFileSync(FILE, JSON.stringify({ ...loadProject(), ...data }, null, 2));
