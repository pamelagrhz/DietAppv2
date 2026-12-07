import { handleApiError } from '../utils/errorHandler.js';

const API_URL = '/api/auth';

const ACCESS_TOKEN_KEY = 'accessToken';
const USER_KEY = 'user';

/**
 * Guarda el access token y los datos básicos del usuario en localStorage.
 * El refresh token ya no se guarda aquí: vive en una cookie HttpOnly.
 */
function setAuthData({ accessToken, user }) {
  if (accessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

/**
 * Realiza el login de un usuario.
 */
export async function login(user, password) {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ user, password }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    await handleApiError(response, 'Error al iniciar sesión', data);
  }

  setAuthData(data.data);
  return data.data;
}

/**
 * Registra un nuevo usuario.
 */
export async function register(userData) {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    await handleApiError(response, 'Error al registrarse', data);
  }

  setAuthData(data.data);
  return data.data;
}

/**
 * Obtiene el access token guardado.
 */
export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

/**
 * Refresca el access token usando la cookie HttpOnly del refresh token.
 * El navegador envía la cookie automáticamente gracias a `credentials: 'include'`.
 */
export async function refreshAccessToken() {
  const response = await fetch(`${API_URL}/refresh`, {
    method: 'POST',
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    clearTokens();
    await handleApiError(response, 'Error al refrescar la sesión', data);
  }

  setAuthData({ accessToken: data.data.accessToken });
  return data.data;
}

/**
 * Limpia los tokens y datos de usuario guardados.
 */
export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/**
 * Cierra la sesión del usuario local y en el backend.
 */
export async function logout() {
  try {
    const response = await fetch(`${API_URL}/logout`, {
      method: 'POST',
      credentials: 'include',
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      await handleApiError(response, 'Error al cerrar sesión', data);
    }

    return data.data;
  } catch {
    // Ignoramos errores de red; el backend limpia la cookie y aquí limpiamos el resto.
    return { message: 'Sesión cerrada' };
  } finally {
    clearTokens();
  }
}

/**
 * Revisa si un nombre de usuario ya está registrado.
 */
export async function checkUsername(username) {
  const response = await fetch(
    `${API_URL}/check-username?username=${encodeURIComponent(username)}`
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    await handleApiError(response, 'Error al verificar el usuario', data);
  }

  return data.data.available === true;
}

/**
 * Obtiene los datos básicos del usuario guardado.
 */
export function getUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Obtiene el rol del usuario guardado.
 */
export function getUserRole() {
  return getUser()?.role || null;
}

/**
 * Revisa si el usuario tiene al menos el rol requerido.
 * Jerarquía: user < colaborador < admin.
 */
export function hasRole(minimumRole) {
  const hierarchy = { user: 1, colaborador: 2, admin: 3 };
  const userLevel = hierarchy[getUserRole()];
  const requiredLevel = hierarchy[minimumRole];
  return !!userLevel && !!requiredLevel && userLevel >= requiredLevel;
}

/**
 * Revisa si hay un access token guardado.
 */
export function isAuthenticated() {
  return !!getAccessToken();
}

/**
 * Configura los headers para peticiones autenticadas.
 */
export function getAuthHeaders() {
  const token = getAccessToken();
  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}
