const swaggerJsdoc = require("swagger-jsdoc");

const commonSchemas = require("./schemas/common.schema");
const authSchemas = require("./schemas/auth.schema");
const authPaths = require("./paths/auth.paths");

// const options = {
//   definition: {
//     openapi: "3.0.3",

//     info: {
//       title: "TallySpurt API",
//       version: "1.0.0",
//       description:
//         "API documentation for the TallySpurt clothing shop management platform.",
//     },

//     servers: [
//       {
//         url: "http://localhost:3000",
//         description: "Local development server",
//       },
//     ],

//     tags: [
//       {
//         name: "Authentication",
//         description: "Authentication and session management APIs",
//       },
//       {
//         name: "Platform Admin",
//         description: "Platform administration APIs",
//       },
//       {
//         name: "Shops",
//         description: "Shop management APIs",
//       },
//       {
//         name: "Users",
//         description: "Shop user management APIs",
//       },
//       {
//         name: "Invitations",
//         description: "User invitation APIs",
//       },
//       {
//         name: "Products",
//         description: "Product management APIs",
//       },
//       {
//         name: "Inventory",
//         description: "Inventory management APIs",
//       },
//       {
//         name: "Billing",
//         description: "Billing and sales APIs",
//       },
//       {
//         name: "Reports",
//         description: "Reporting and analytics APIs",
//       },
//     ],

//     paths: {
//       ...authPaths,
//     },

//     components: {
//       securitySchemes: {
//         bearerAuth: {
//           type: "http",
//           scheme: "bearer",
//           bearerFormat: "JWT",
//         },
//       },
//     },
//   },

//   apis: [],
// };
const options = {
  definition: {
    openapi: "3.0.3",

    info: {
      title: "TallySpurt API",
      version: "1.0.0",
      description:
        "API documentation for the TallySpurt clothing shop management platform.",
    },

    servers: [
      {
        url: "http://localhost:3000",
        description: "Local development server",
      },
    ],

    tags: [
      {
        name: "Authentication",
        description: "Authentication and session management APIs",
      },
      {
        name: "Platform Admin",
        description: "Platform administration APIs",
      },
      {
        name: "Shops",
        description: "Shop management APIs",
      },
      {
        name: "Users",
        description: "Shop user management APIs",
      },
      {
        name: "Invitations",
        description: "User invitation APIs",
      },
    ],

    paths: {
      ...authPaths,
    },

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },

      schemas: {
        ...commonSchemas,
        ...authSchemas,
      },
    },
  },
  // REQUIRED by swagger-jsdoc
  apis: [],
};

module.exports = swaggerJsdoc(options);
