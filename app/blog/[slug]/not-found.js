import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <h1>404 - Blog Not Found</h1>

      <p>Sorry, the blog post you are looking for doesn't exist.</p>

      <Link href="/" className="back-link">
        ← Back to Blog
      </Link>
    </main>
  );
}