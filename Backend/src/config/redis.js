// const IORedis = require('ioredis');

// const redisConnection = new IORedis(
//     process.env.REDIS_URL,
//     {
//         maxRetriesPerRequest: null
//     }
// )

// module.exports = redisConnection;

const IORedis = require("ioredis");

if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL is not configured");
}

const redisConnection = new IORedis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,

    enableReadyCheck: true,
    retryStrategy(times) {
        return Math.min(times * 1000, 10000);
    },
});

redisConnection.on("connect", () => {
    console.log("Redis connecting...");
});

redisConnection.on("ready", () => {
    console.log("Redis connection established.");
});

redisConnection.on("error", (error) => {
    console.error("Redis connection error:", error.message);
});

module.exports = redisConnection;