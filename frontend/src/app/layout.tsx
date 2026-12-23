import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "GradPilot — Financial Flight Simulator for College Decisions",
  description:
    "Model 10-year university financial trajectories, expose disguised loans in financial aid letters via AI X-Ray, stress-test offers against real-world shocks, and close tuition gaps with 0/1 Knapsack optimization.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#09090B] font-sans text-[#FAFAFA] antialiased selection:bg-[#10B981]/30 selection:text-[#FAFAFA]">
        {children}
      </body>
    </html>
  );
}
