import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";
import "./index.css";
import App from "./App.jsx";

if (window.location.hostname === "127.0.0.1") {
	const { protocol, port, pathname, search, hash } = window.location;
	const nextUrl = `${protocol}//localhost${port ? `:${port}` : ""}${pathname}${search}${hash}`;
	window.location.replace(nextUrl);
}

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<GoogleReCaptchaProvider
			reCaptchaKey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
			scriptProps={{
				async: true,
				defer: true,
				appendTo: "head",
			}}
		>
			<BrowserRouter>
				<App />
			</BrowserRouter>
		</GoogleReCaptchaProvider>
	</StrictMode>,
);
