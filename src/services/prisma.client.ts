let prisma;

try {
	// Lazy require so commands like `npm install` don't crash when @prisma/client
	// is not yet installed during setup.
	// eslint-disable-next-line @typescript-eslint/no-var-requires, @typescript-eslint/no-unsafe-assignment
	const { PrismaClient } = require("@prisma/client");
	// eslint-disable-next-line @typescript-eslint/no-unsafe-call
	prisma = new PrismaClient();
} catch (e) {
	// Prisma client not available yet — callers should handle null/undefined.
	// Keep a silent fallback to avoid breaking unrelated tooling during setup.
	// console.warn("@prisma/client not available yet");
	prisma = null;
}

export { prisma };
