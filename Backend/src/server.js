const env = require("./config/env");
const app = require("../app.js");
const prisma = require("./config/database");

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log("Database connected successfully");

    app.listen(env.port, () => {
      console.log(`Server is running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to connect to database:", error);

    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();
