//Configure express and middlewares
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import recipesRoutes from './routes/recipes.routes.js';
import ingredientsRoutes from './routes/ingredients.routes.js';
import mealPlansRoutes from './routes/mealPlans.routes.js';
import usersRoutes from './routes/users.routes.js';
import recipeTypesRoutes from './routes/recipeTypes.routes.js';
import authRoutes from './routes/auth.routes.js';
import AppError from './utils/AppError.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(cors({
  origin: FRONTEND_URL,
  credentials: true, // Allow cookies (HttpOnly refresh token) to be sent cross-origin
}));
app.use(express.json()); // Middleware to parse JSON bodies
app.use(cookieParser()); // Middleware to parse cookies

//all the recipes routes will be prefixed with /recipes
//use routes/recipes.routes.js for all the endpoints related to recipes
app.use('/recipes', recipesRoutes);
app.use('/recipe-types', recipeTypesRoutes);
app.use('/ingredients', ingredientsRoutes);
app.use('/meal-plans', mealPlansRoutes);
app.use('/users', usersRoutes);
app.use('/auth', authRoutes);

// Catch-all for undefined routes
app.use((req, res, next) => {
  next(new AppError(404, 'ROUTE_NOT_FOUND', 'Route not found'));
});

// Centralized error handler must be registered after all routes
app.use(errorHandler);

export default app;