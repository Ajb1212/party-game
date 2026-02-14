import "./globals.css";
import React from "react";
import { GameStoreProvider } from "@/components/game-store";

export const metadata = {
  title: "Party Gamebox",
  description: "Mobile-first party game box prototype",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <GameStoreProvider>{children}</GameStoreProvider>
      </body>
    </html>
  );
}
