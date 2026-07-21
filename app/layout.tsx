import type { Metadata } from "next";
import "./globals.css";
import { PulseProvider } from "@/components/PulseContext";

export const metadata: Metadata = {
  title: "Pulse — Team task clarity",
  description: "A real-time team task tracker built to replace spreadsheets.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <PulseProvider>{children}</PulseProvider>
      </body>
    </html>
  );
}

