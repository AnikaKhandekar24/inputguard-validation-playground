import "./globals.css";
import "./hero-fix.css";

export const metadata = {
  title: "InputGuard - Input Validation Playground",
  description: "An interactive safe lab for learning input validation, sanitization, and injection prevention."
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
