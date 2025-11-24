import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "../components/common/ProtectedRoute/ProtectedRoutee";
import { HomePage } from "../pages/HomePage/HomePage";
import { DashboardPage } from "../pages/DashboardPage/DashboardPage";
import { ForgotPasswordPage } from "../pages/ForgotPasswordPage/ForgotPasswordPage";
import { ResetPasswordPage } from "../pages/ResetPasswordPage/ResetPasswordPage";
import { ErrorPage } from "../pages/ErrorPage/ErrorPage";
import { ROUTES } from "../utils/constants";
import { LoginPage } from "../pages/AuthPage/Login";

const AppRoutes = () => {
	return (
		<Routes>
			<Route path={ROUTES.HOME} element={<HomePage />} />
			<Route path={ROUTES.AUTH} element={<LoginPage />} />
			<Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
			<Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
			<Route path={ROUTES.ERROR} element={<ErrorPage />} />

			{/* Dashboard básico */}
			<Route
				path="/dashboard/*"
				element={
					<ProtectedRoute>
						<DashboardPage />
					</ProtectedRoute>
				}
			/>

			{/* Ruta catch-all para 404 */}
			<Route
				path="*"
				element={
					<Navigate
						to={ROUTES.ERROR}
						state={{ error: { status: 404, message: "Página no encontrada" } }}
						replace
					/>
				}
			/>
		</Routes>
	);
};

export default AppRoutes;
