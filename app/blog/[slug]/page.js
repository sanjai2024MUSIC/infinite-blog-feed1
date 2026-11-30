import Link from "next/link";
import { notFound } from "next/navigation";
import posts from "../../data/post";

export const instant = false;

export default async function BlogDetails({ params }) {
  const { slug } = await params;

  const post = posts.find((item) => item.slug === slug);

  if (!post) {
  notFound();
}
  return (
    <main>
      <small>{post.category}</small>

      <h1>{post.title}</h1>

      <p>{post.description}</p>

      <hr />

      <article>
        <p>{post.content || post.description}</p>
      </article>
      <Link href="/" className="back-link">
  ← Back to Blog
</Link>
    </main>
  );
}
