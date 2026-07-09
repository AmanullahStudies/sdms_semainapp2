import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* JPEG favicon */}
        <link rel="icon" href="/urdu.jpeg" type="image/jpeg" />

        {/* Better support across devices */}
        <link rel="apple-touch-icon" href="/urdu.jpeg" />

        {/* Optional: browser UI color */}
        <meta name="theme-color" content="#000000" />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
