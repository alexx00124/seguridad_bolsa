import React from "react";

const ErrorMessage = ({ error }) => {
	if (!error) return null;

	return (
		<div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex-shrink-0">
			<p className="text-red-600 text-sm">⚠️ {error}</p>
		</div>
	);
};

export default ErrorMessage;
