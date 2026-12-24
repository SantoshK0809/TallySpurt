// import {Queue} from 'bullmq';
// import redisConnection from '../config/redis';

// export const emailQueue = new Queue("email-queue", {
//     connection: redisConnection,
//     defaultJobOptions: {
//         attempts: 5,
//         backoff: {
//             type: "exponential",
//             delay: 5000,
//         },
//         removeOnComplete: 1000,
//         removeOnFail: 5000
//     }
// })

const { Queue } = require("bullmq");
const redisConnection = require("../config/redis");

const emailQueue = new Queue("email-queue", {
    connection: redisConnection,
    defaultJobOptions: {
        attempts: 5,
        backoff: {
            type: "exponential",
            delay: 5000,
            jitter: 0.5,
        },
        removeOnComplete: {
            age: 24 * 60 * 60,
            count: 1000,
        },
        removeOnFail: {
            age: 7 * 24 * 60 * 60,
            count: 5000,
        },
    },
});

module.exports = emailQueue;