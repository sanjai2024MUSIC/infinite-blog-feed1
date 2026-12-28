import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import connectDB from "@/lib/mongodb";
import Post from "@/models/post";
import { verifyToken } from "@/lib/auth";



export default async function BlogDetails({ params }) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const user = verifyToken(token);

  if (!user) {
    redirect("/login");
  }

  await connectDB();

  const { slug } = await params;

  const post = await Post.findOne({ slug }).lean();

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