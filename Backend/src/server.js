const env = require("./config/env");
const logger = require("./utils/logger");
const app = require("../app.js");
const prisma = require("./config/database");

const startServer = async () => {
  try {
    await prisma.$connect();
    logger.info("Database connected successfully");

    app.listen(env.port, () => {
      logger.info(`Server is running on port ${env.port}`, {
        nodeEnv: env.nodeEnv,
      });
    });
  } catch (error) {
    logger.error("Failed to connect to database", { error });

    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();
