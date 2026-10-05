const commonSchemas = {
  ApiError: {
    type: "object",
    required: ["statusCode", "success", "message", "errors"],
    properties: {
      statusCode: {
        type: "integer",
        example: 400,
      },
      success: {
        type: "boolean",
        example: false,
      },
      message: {
        type: "string",
        example: "Validation failed",
      },
      errors: {
        type: "array",
        items: {
          type: "object",
        },
        example: [],
      },
    },
  },

  ValidationError: {
    type: "object",
    properties: {
      type: {
        type: "string",
        example: "field",
      },
      value: {
        type: "string",
        example: "invalid-email",
      },
      msg: {
        type: "string",
        example: "Please provide a valid email address",
      },
      path: {
        type: "string",
        example: "email",
      },
      location: {
        type: "string",
        example: "body",
      },
    },
  },

  ApiResponse: {
    type: "object",
    required: ["statusCode", "success", "message", "data"],
    properties: {
      statusCode: {
        type: "integer",
        example: 200,
      },
      success: {
        type: "boolean",
        example: true,
      },
      message: {
        type: "string",
        example: "Operation successful",
      },
      data: {},
    },
  },
};

module.exports = commonSchemas;