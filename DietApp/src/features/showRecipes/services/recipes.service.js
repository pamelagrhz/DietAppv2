import { parseSuccess } from '../../../utils/errorHandler.js';
import { getAuthHeaders } from '../../../services/auth.service.js';

export const getRecipes = async () => {
    const response = await fetch('/api/recipes', {
        headers: getAuthHeaders(),
    });
    return parseSuccess(response);
}

export const getIngredients = async (query = '') => {
    const searchParams = new URLSearchParams();
    if (query.trim()) {
        searchParams.set('q', query.trim());
    }

    const endpoint = searchParams.toString()
        ? `/api/ingredients?${searchParams.toString()}`
        : '/api/ingredients';

    const response = await fetch(endpoint, {
        headers: getAuthHeaders(),
    });
    return parseSuccess(response);
};

export const createRecipe = async (recipeData) => {
    const response = await fetch('/api/recipes', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...getAuthHeaders(),
        },
        body: JSON.stringify(recipeData),
    });

    return parseSuccess(response);
};

export const getRecipeTypes = async () => {
    const response = await fetch('/api/recipe-types', {
        headers: getAuthHeaders(),
    });
    return parseSuccess(response);
};
