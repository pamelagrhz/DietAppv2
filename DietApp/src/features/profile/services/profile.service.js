import { parseSuccess } from '../../../utils/errorHandler.js';
import { getAuthHeaders } from '../../../services/auth.service.js';

export const getProfileByUsername = async (username) => {
  const response = await fetch(`/api/users/${encodeURIComponent(username)}`, {
    headers: getAuthHeaders(),
  });
  return parseSuccess(response);
};

export const updateProfilePassword = async ({ username, currentPassword, newPassword, confirmPassword }) => {
  const response = await fetch(`/api/users/${encodeURIComponent(username)}/password`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify({
      currentPassword,
      newPassword,
      confirmPassword,
    }),
  });

  return parseSuccess(response);
};
