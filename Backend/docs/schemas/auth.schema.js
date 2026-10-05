const authSchemas = {
  User: {
    type: "object",
    required: [
      "id",
      "email",
      "firstName",
      "lastName",
      "role",
      "shopId",
      "isActive",
    ],
    properties: {
      id: {
        type: "string",
        format: "uuid",
        example: "550e8400-e29b-41d4-a716-446655440000",
      },
      email: {
        type: "string",
        format: "email",
        example: "owner@example.com",
      },
      firstName: {
        type: "string",
        example: "Santosh",
      },
      lastName: {
        type: "string",
        example: "Kirtane",
      },
      role: {
        type: "string",
        example: "SHOP_OWNER",
      },
      shopId: {
        type: "string",
        format: "uuid",
        nullable: true,
        example: "650e8400-e29b-41d4-a716-446655440000",
      },
      isActive: {
        type: "boolean",
        example: true,
      },
    },
  },

  LoginRequest: {
    type: "object",
    required: ["email", "password"],
    properties: {
      email: {
        type: "string",
        format: "email",
        example: "owner@example.com",
      },
      password: {
        type: "string",
        example: "password123",
      },
    },
  },

  RefreshTokenRequest: {
    type: "object",
    required: ["refreshToken"],
    properties: {
      refreshToken: {
        type: "string",
        example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      },
    },
  },

  SetPasswordRequest: {
    type: "object",
    required: ["password"],
    properties: {
      password: {
        type: "string",
        minLength: 8,
        example: "newPassword123",
      },
    },
  },

  AuthData: {
    type: "object",
    required: ["accessToken", "refreshToken", "user"],
    properties: {
      accessToken: {
        type: "string",
        example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      },
      refreshToken: {
        type: "string",
        example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      },
      user: {
        $ref: "#/components/schemas/User",
      },
    },
  },

  LoginResponse: {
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
        example: "Login successful",
      },
      data: {
        $ref: "#/components/schemas/AuthData",
      },
    },
  },

  RefreshResponse: {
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
        example: "Session refreshed successfully",
      },
      data: {
        $ref: "#/components/schemas/AuthData",
      },
    },
  },

  LogoutResponse: {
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
        example: "Logout successful",
      },
      data: {
        nullable: true,
        example: null,
      },
    },
  },

  SetPasswordResponse: {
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
        example: "Password set successfully",
      },
      data: {
        $ref: "#/components/schemas/User",
      },
    },
  },
};

module.exports = authSchemas;