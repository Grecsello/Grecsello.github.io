import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLang, type Lang } from "@/lib/i18n";
import { profile, ui } from "@/lib/profile";

const nav = [
	{ to: "/", label: ui.nav.home },
	{ to: "/progetti", label: ui.nav.projects },
	{ to: "/contatti", label: ui.nav.contact },
] as const;

const langs: Lang[] = ["it", "en"];

type ThemePreference = "system" | "light" | "dark";

export function SiteHeader() {
	const { lang, setLang } = useLang();
	const [theme, setTheme] = useState<ThemePreference>("system");
	const [systemIsDark, setSystemIsDark] = useState(false);
	const manualTheme = useRef(false);

	useEffect(() => {
		const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
		setSystemIsDark(systemTheme.matches);

		function followSystem(event: MediaQueryListEvent) {
			setSystemIsDark(event.matches);
		}

		systemTheme.addEventListener("change", followSystem);

		try {
			const saved = localStorage.getItem("site-theme-mode");

			if (saved === "system" || saved === "light" || saved === "dark") {
				setTheme(saved);
			} else {
				// Migrate old saved light/dark choices back to following the system.
				localStorage.removeItem("site-theme");
				localStorage.setItem("site-theme-mode", "system");
			}
		} catch {
			// System theme still works when browser storage is unavailable.
		}

		return () => systemTheme.removeEventListener("change", followSystem);
	}, []);

	const isDark = theme === "system" ? systemIsDark : theme === "dark";

	useEffect(() => {
		document.documentElement.classList.toggle("dark", isDark);
	}, [isDark]);

	const themeLabel =
		theme === "light"
			? lang === "it"
				? "Usa tema di sistema"
				: "Use system theme"
			: (isDark ? ui.nav.lightTheme : ui.nav.darkTheme)[lang];

	function toggleTheme() {
		const next: ThemePreference =
			theme === "system"
				? systemIsDark
					? "light"
					: "dark"
				: theme === "dark"
				? "light"
				: "system";

		setTheme(next);

		try {
			localStorage.setItem("site-theme-mode", next);
		} catch {
			// The toggle still works when browser storage is unavailable.
		}
	}

	return (
		<header className="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-4 px-6 pt-10 pb-6">
			<Link to="/" className="font-mono text-sm tracking-tight text-foreground">
				{profile.name.toLowerCase().replace(" ", ".")}
			</Link>
			<div className="flex w-full items-center justify-between gap-3 font-mono text-sm sm:w-auto sm:gap-4">
				<nav className="flex gap-4">
					{nav.map((item) => (
						<Link
							key={item.to}
							to={item.to}
							activeOptions={{ exact: true }}
							className="text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-copper"
						>
							{item.label[lang]}
						</Link>
					))}
				</nav>
				<div className="flex items-center gap-1 text-xs" role="group" aria-label="Language">
					{langs.map((l, i) => (
						<span key={l} className="flex items-center gap-1">
							{i > 0 && <span className="text-border">/</span>}
							<Button
								type="button"
								variant="ghost"
								onClick={() => setLang(l)}
								aria-pressed={lang === l}
								className="h-8 px-1 font-mono text-xs uppercase text-muted-foreground hover:text-foreground aria-pressed:text-foreground"
							>
								{l}
							</Button>
						</span>
					))}
				</div>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					className="h-8 w-8 shrink-0 text-muted-foreground"
					aria-label={themeLabel}
					title={themeLabel}
					onClick={toggleTheme}
				>
					{theme === "light" ? (
            <Monitor aria-hidden="true" />
          ) : isDark ? (
            <Sun aria-hidden="true" />
          ) : (
            <Moon aria-hidden="true" />
          )}
				</Button>
			</div>
		</header>
	);
}

export function SiteFooter() {
	return (
		<footer className="mx-auto w-full max-w-2xl px-6 pt-16 pb-10">
			<div className="trace-rule" />
			<p className="label-mono mt-6">
				© {new Date().getFullYear()} {profile.name}
			</p>
		</footer>
	);
}
