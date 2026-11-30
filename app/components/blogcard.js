import Link from "next/link";

export default function BlogCard({ post }) {
  return (
    <article className="blog-card">
      <span className="blog-category">
        {post.category}
      </span>

      <h2>
        <Link href={`/blog/${post.slug}`}>
          {post.title}
        </Link>
      </h2>

      <p>{post.description}</p>
    </article>
  );
}