import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";

if (window.location.hostname === "127.0.0.1") {
	const { protocol, port, pathname, search, hash } = window.location;
	const nextUrl = `${protocol}//localhost${port ? `:${port}` : ""}${pathname}${search}${hash}`;
	window.location.replace(nextUrl);
}

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<BrowserRouter>
			<App />
		</BrowserRouter>
	</StrictMode>,
);
