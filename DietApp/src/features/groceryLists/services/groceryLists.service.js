import { parseSuccess } from '../../../utils/errorHandler.js';
import { getAuthHeaders } from '../../../services/auth.service.js';

export const getAllRecipes = async () => {
  const response = await fetch('/api/recipes', {
    headers: getAuthHeaders(),
  });
  return parseSuccess(response);
};
