// const { findUserById } = require("../services/user.service")
// const { AUTH_COOKIE_NAME } = require('../constants/auth.constants');

// const jwt = require("jsonwebtoken");

// const isAuthenticated = async (req, res, next) => {
//   try {
//     // const token = req.cookies.accessToken;
//     const token = req.cookies?.[AUTH_COOKIE_NAME];

//     if (!token) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required.",
//       });
//     }

//     const decoded = jwt.verify(
//       token,
//       process.env.JWT_SECRET
//     );

//     // const user = await User.findById(decoded.userId)
//     //   .select("-password");
//     const user = await findUserById(decoded.userId);

//     // if (!user) {
//     //   return res.status(401).json({
//     //     success: false,
//     //     message: "User not found.",
//     //   });
//     // }

//     if (!user || !user.isActive) {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid or inactive account.",
//       });
//     }

//     req.user = user;

//     next();
//   } catch (error) {
//     return res.status(401).json({
//       success: false,
//       message: "Invalid or expired authentication token.",
//     });
//   }
// };

// module.exports = isAuthenticated


const jwt = require("jsonwebtoken");
const {
  findUserById,
} = require("../services/user.service");
const { AUTH_COOKIE_NAME } = require("../constants/auth.constants")

const isAuthenticated = async (req, res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session.",
      });
    }

    return next(error);
  }

  try {
    const user = await findUserById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive account.",
      });
    }

    req.user = user;

    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = isAuthenticated;