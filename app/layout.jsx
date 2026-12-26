import "../components/site/app.css";
import { ThemeProvider } from "next-themes";
export const metadata = {
  title: "Karza Mukt Solution",
  description: "Professional debt resolution guidance and support.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {/* <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          enableColorScheme
          storageKey="karza-mukt-theme"
          disableTransitionOnChange
        > */}
          {children}
        {/* </ThemeProvider> */}
      </body>
    </html>
  );
}
