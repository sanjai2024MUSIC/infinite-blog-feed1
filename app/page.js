
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useRef, useCallback } from "react";
import BlogCard from "./components/blogcard";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(true);

  const router = useRouter();

  const pageRef = useRef(1);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);

  // Fetch blog posts
  const fetchPosts = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;

    loadingRef.current = true;
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/posts?page=${pageRef.current}&limit=2`
      );

      // Redirect if user is not authenticated
      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch posts");
      }

      const data = await response.json();

      console.log("Posts received:", data.posts);

      setPosts((previousPosts) => [
        ...previousPosts,
        ...data.posts,
      ]);

      pageRef.current += 1;
      hasMoreRef.current = data.hasMore;
      setHasMore(data.hasMore);

    } catch (error) {
      console.error("Error fetching posts:", error);
      setError("Unable to load posts. Please try again.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [router]);

  // Logout functionality
  async function handleLogout() {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      // Clear local page state
      setPosts([]);
      pageRef.current = 1;
      hasMoreRef.current = false;
      setHasMore(false);

      // Redirect to login
      router.replace("/login");
      router.refresh();

    } catch (error) {
      console.error("Logout error:", error);
      setError("Unable to logout. Please try again.");
    }
  }

  // Initial post loading
  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // Infinite scroll
  useEffect(() => {
    if (posts.length === 0 || !hasMore) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        fetchPosts();
      }
    });

    const target = document.querySelector("#scroll-target");

    if (target) {
      observer.observe(target);
    }

    return () => observer.disconnect();
  }, [posts.length, hasMore, fetchPosts]);

  return (
    <main>
      <button onClick={handleLogout} disabled={loading === false && false}>
        Logout
      </button>

      <h1>My Blog</h1>

      <p>Discover interesting articles and stories.</p>

      {error && (
        <div>
          <p>{error}</p>
          <button onClick={fetchPosts}>
            Try Again
          </button>
        </div>
      )}

      <p>Posts loaded: {posts.length}</p>

      {posts.map((post) => (
        <BlogCard key={post.id} post={post} />
      ))}

      <div id="scroll-target" style={{ height: "20px" }} />

      {loading && <p>Loading more posts...</p>}

      {!hasMore && posts.length > 0 && (
        <p>You have reached the end!</p>
      )}
    </main>
  );
}
