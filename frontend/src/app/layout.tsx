import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fast Board",
  description: "A fast bulletin board with Next.js and FastAPI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased min-h-screen flex flex-col">
        <header className="bg-slate-800 text-white p-4 shadow-md">
          <div className="container mx-auto">
            <h1 className="text-2xl font-bold">Fast Board</h1>
          </div>
        </header>
        <main className="flex-grow container mx-auto p-4 sm:p-8">
          {children}
        </main>
        <footer className="bg-slate-100 p-4 text-center text-slate-500 text-sm border-t">
          &copy; 2024 Fast Board Application
        </footer>
      </body>
    </html>
  );
}
