import AppError from '../utils/AppError.js';
import sendSuccess from '../utils/response.js';
import {
  authenticateUser,
  createUser,
  findRefreshTokenByHash,
  generateTokenPair,
  hashRefreshToken,
  isUsernameAvailable,
  revokeAllUserRefreshTokens,
  revokeRefreshToken,
  rotateRefreshToken,
  verifyRefreshToken,
} from '../services/auth.services.js';

const REFRESH_TOKEN_COOKIE = 'refreshToken';
const REFRESH_TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const isProduction = process.env.NODE_ENV === 'production';

/**
 * Configura la cookie HttpOnly con el refresh token.
 */
function setRefreshTokenCookie(res, refreshToken) {
  res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    httpOnly: true,
    secure: isProduction, // true in production (HTTPS), false in development (HTTP localhost)
    sameSite: isProduction ? 'none' : 'strict', // 'none' requires secure=true for cross-site in production
    maxAge: REFRESH_TOKEN_MAX_AGE_MS,
    path: '/',
  });
}

/**
 * Limpia la cookie del refresh token.
 */
function clearRefreshTokenCookie(res) {
  res.clearCookie(REFRESH_TOKEN_COOKIE, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'strict',
    path: '/',
  });
}

// Login a user
export const login = async (req, res, next) => {
  try {
    const { user = '', password = '' } = req.body ?? {};

    const authenticatedUser = await authenticateUser(user, password);
    const { accessToken, refreshToken } = await generateTokenPair(authenticatedUser);

    setRefreshTokenCookie(res, refreshToken);

    sendSuccess(res, {
      message: 'Login successful',
      user: authenticatedUser,
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// Register a new user
export const register = async (req, res, next) => {
  try {
    const {
      username = '',
      name = '',
      birthYear = '',
      genre = '',
      mail = '',
      password = '',
    } = req.body ?? {};

    const newUser = await createUser({
      username,
      name,
      birthYear,
      genre,
      mail,
      password,
    });

    const { accessToken, refreshToken } = await generateTokenPair(newUser);

    setRefreshTokenCookie(res, refreshToken);

    sendSuccess(res, {
      message: 'User registered successfully',
      user: newUser,
      accessToken,
    }, 201);
  } catch (error) {
    next(error);
  }
};

// Refresh access token using a refresh token from an HttpOnly cookie
export const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];

    if (!refreshToken) {
      throw new AppError(401, 'MISSING_REFRESH_TOKEN', 'Refresh token is required');
    }

    const storedToken = await verifyRefreshToken(refreshToken);
    const { accessToken, refreshToken: newRefreshToken } = await rotateRefreshToken(storedToken);

    setRefreshTokenCookie(res, newRefreshToken);

    sendSuccess(res, {
      message: 'Token refreshed successfully',
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

// Logout a user
export const logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];

    // If a refresh token cookie exists, revoke it in the database.
    if (refreshToken) {
      const tokenHash = hashRefreshToken(refreshToken);
      const storedToken = await findRefreshTokenByHash(tokenHash);
      if (storedToken && !storedToken.revoked_at) {
        await revokeRefreshToken(storedToken.id);
      }
    }

    clearRefreshTokenCookie(res);

    sendSuccess(res, { message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
};

//Check if a username is available
export const checkUsername = async (req, res, next) => {
  try {
    const { username = '' } = req.query;

    const available = await isUsernameAvailable(username);

    sendSuccess(res, {
      available,
      username: String(username).trim(),
    });
  } catch (error) {
    next(error);
  }
};
