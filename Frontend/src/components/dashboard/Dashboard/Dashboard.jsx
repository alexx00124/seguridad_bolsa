import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Profile } from "../Profile/Profile";
import { Jobs } from "../Jobs/Jobs";
import { AI } from "../AI/AI";

export const Dashboard = () => {
	return (
		<div className="min-h-screen">
			<Routes>
				<Route
					path="/"
					element={<Navigate to="/dashboard/profile" replace />}
				/>
				<Route path="/profile" element={<Profile />} />
				<Route path="/jobs" element={<Jobs />} />
				<Route path="/ai" element={<AI />} />
			</Routes>
		</div>
	);
};
