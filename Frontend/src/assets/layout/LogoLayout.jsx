import React from "react";
import { Link } from "react-router-dom";

export const LogoLayout = () => {
	return (
		<header className="w-full p-6 fixed top-0 left-0 z-50 flex items-center">
			<Link
				to="/"
				className="flex items-center space-x-3 text-slate-700 hover:text-blue-600 transition-colors"
			>
				{/* Imagen del logotipo */}
				<img
					src="/LOGOTIPO.png"
					alt="Logotipo"
					className="w-8 h-8 object-contain"
				/>

				{/* Texto del logo */}
				<div className="flex items-center space-x-2">
					<h1 className="text-2xl font-black text-[rgb(2,0,102)]">UDC</h1>
					<div
						className="w-1 h-6 rounded-full"
						style={{ backgroundColor: "rgb(255,203,0)" }}
					></div>
					<div className="flex flex-col relative">
						<h2 className="text-sm font-black tracking-wider text-[rgb(211,30,41)]">
							EMPLEO
							<span
								className="absolute -top-1 -right-8 text-[8px] font-bold opacity-50 tracking-widest"
								style={{ color: "rgb(2,0,102)" }}
							>
								PORTAL
							</span>
						</h2>
						<div
							className="mt-0.5 h-0.5 w-full rounded-full"
							style={{
								background:
									"linear-gradient(90deg, rgb(211,30,41) 0%, rgb(255,150,50) 50%, rgb(255,203,0) 100%)",
							}}
						></div>
					</div>
				</div>
			</Link>
		</header>
	);
};
