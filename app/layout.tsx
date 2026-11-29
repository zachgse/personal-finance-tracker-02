import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import PasswordGate from "@/components/PasswordGate";
import Sidebar from "@/components/Sidebar";
import { PasswordProvider } from "@/context/PasswordContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Finance Tracker",
  description: "Track your savings and expenses",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white p-5">
        <PasswordProvider>
          <PasswordGate>
            <div className="flex flex-col gap-5 lg:flex-row">
              <Sidebar />
              <main className="min-w-0 flex-1">{children}</main>
            </div>
          </PasswordGate>
        </PasswordProvider>
        <ToastContainer position="top-right" />
      </body>
    </html>
  );
}
