import { Head, Html, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head />
      <body className="bg-nexus-bg text-nexus-text antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
