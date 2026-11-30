
import { NextResponse } from "next/server";
import posts from "../../data/post";

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  const page = Number(searchParams.get("page")) || 1;
  const limit = Number(searchParams.get("limit")) || 2;

  const startIndex = (page - 1) * limit;

  const paginatedPosts = posts.slice(
    startIndex,
    startIndex + limit
  );

  return NextResponse.json({
    posts: paginatedPosts,
    currentPage: page,
    hasMore: startIndex + limit < posts.length,
  });
}
