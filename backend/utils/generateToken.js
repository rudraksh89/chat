import jwt from 'jsonwebtoken';

const generateTokenAndSetCookie = (userId, res) => {
  // Check if secret exists to prevent server crash
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not defined in environment variables");
    return;
  }

  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '15d',
  });

  res.cookie("jwt", token, {
    maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days in milliseconds
    httpOnly: true, // Prevents JavaScript from reading the cookie
    sameSite: "strict", // Prevents CSRF attacks
    secure: process.env.NODE_ENV !== "development", // Only sends over HTTPS in production
  });

  return token; // Sometimes useful to return the token for testing
};

export default generateTokenAndSetCookie;