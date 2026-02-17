import fs from "node:fs";
import path from "node:path";

let rootDir = new URL("..", import.meta.url).pathname;
if (process.platform === "win32") {
  rootDir = rootDir.replace(/^\/([A-Z]:)/, "$1");
}
rootDir = path.resolve(rootDir);
const rootClientDir = path.join(rootDir, "node_modules", "@prisma");
const rootEngineDir = path.join(rootDir, "node_modules", ".prisma");

const services = [
	"services/ms-auth",
	"services/ms-cv",
	"services/ms-jobs",
	"services/ms-matching",
	"services/ms-recommendation",
	"services/ms-scraping",
];

const ensureDir = (dir) => {
	if (!fs.existsSync(dir)) {
		fs.mkdirSync(dir, { recursive: true });
	}
};

const copyDir = (from, to) => {
	if (!fs.existsSync(from)) {
		throw new Error(`No existe ${from}. Ejecuta prisma generate en la raiz.`);
	}
	fs.rmSync(to, { recursive: true, force: true });
	fs.cpSync(from, to, { recursive: true });
};

try {
	for (const service of services) {
		const serviceDir = path.join(rootDir, service, "node_modules");
		ensureDir(serviceDir);
		copyDir(rootClientDir, path.join(serviceDir, "@prisma"));
		copyDir(rootEngineDir, path.join(serviceDir, ".prisma"));
	}
	console.log("Prisma client sincronizado en microservicios.");
} catch (error) {
	console.error(error.message);
	process.exit(1);
}
