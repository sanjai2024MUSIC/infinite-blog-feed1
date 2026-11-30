
"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import BlogCard from "./components/blogcard";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(true);

  const pageRef = useRef(1);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);

  const fetchPosts = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;

    loadingRef.current = true;
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/posts?page=${pageRef.current}&limit=2`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch posts");
      }

      const data = await response.json();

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
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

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
      <h1>My Blog</h1>
      {error && (
  <div>
    <p>{error}</p>
    <button onClick={fetchPosts}>
      Try Again
    </button>
  </div>
)}
      <p>Discover interesting articles and stories.</p>

      {posts.map((post) => (
        <BlogCard key={post.id} post={post} />
      ))}

      <div id="scroll-target" style={{ height: "20px" }} />

      {loading && <p>Loading more posts...</p>}

      {!hasMore && <p>You have reached the end!</p>}
    </main>
  );
}
