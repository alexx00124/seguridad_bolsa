import { Routes, Route, Navigate } from "react-router-dom";
import { Profile } from "../Profile/Profile";
import { Jobs } from "../Jobs/Jobs";
import { AI } from "../AI/AI";
import { useAuth } from "../../../context/AuthContextt";
import {
	DASHBOARD_SECTIONS,
	getDefaultDashboardRouteBySubtype,
	isDashboardSectionAllowed,
} from "../../../utils/constants";

export const Dashboard = () => {
	const { studentSubtype } = useAuth();
	const defaultRoute = getDefaultDashboardRouteBySubtype(studentSubtype);

	const renderSection = (section, component) => {
		if (isDashboardSectionAllowed(studentSubtype, section)) {
			return component;
		}

		return <Navigate to={defaultRoute} replace />;
	};

	return (
		<div className="min-h-screen">
			<Routes>
				<Route path="/" element={<Navigate to={defaultRoute} replace />} />
				<Route
					path="/profile"
					element={renderSection(DASHBOARD_SECTIONS.PROFILE, <Profile />)}
				/>
				<Route
					path="/jobs"
					element={renderSection(DASHBOARD_SECTIONS.JOBS, <Jobs />)}
				/>
				<Route
					path="/ai"
					element={renderSection(DASHBOARD_SECTIONS.AI, <AI />)}
				/>
				<Route path="*" element={<Navigate to={defaultRoute} replace />} />
			</Routes>
		</div>
	);
};
