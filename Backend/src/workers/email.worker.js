const { Worker } = require("bullmq");

const redisConnection = require("../config/redis");
const sendVerificationMail = require("../services/email.service");

const emailWorker = new Worker(
    "email-queue",

    async (job) => {
        const { email, verificationToken, otp } = job.data;

        console.info("Processing email job", {
            jobId: job.id,
            jobName: job.name,
            attemptsMade: job.attemptsMade,
        });

        const result = await sendVerificationMail({
            email,
            verificationToken,
            otp,
        });

        console.info("Email processed successfully", {
            jobId: job.id,
            messageId: result.messageId,
        });

        return { success: true };
    },

    {
        connection: redisConnection,
        concurrency: 5,
    }
);

emailWorker.on("completed", (job) => {
    console.info("Email job completed", {
        jobId: job.id,
    });
});

emailWorker.on("failed", (job, error) => {
    console.error("Email job failed", {
        jobId: job?.id,
        attemptsMade: job?.attemptsMade,
        error: error.message,
    });
});

emailWorker.on("error", (error) => {
    console.error("Email worker error:", error);
});

module.exports = emailWorker;