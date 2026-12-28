import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Post from "@/models/post";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";

export async function GET(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    const user = verifyToken(token);

    if (!user) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);

    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 2;

    const startIndex = (page - 1) * limit;

    const posts = await Post.find()
      .sort({ id: 1 })
      .skip(startIndex)
      .limit(limit);

    const totalPosts = await Post.countDocuments();

    return NextResponse.json({
      posts: posts,
      currentPage: page,
      hasMore: startIndex + posts.length < totalPosts
    });

  } catch (error) {
    console.error("Posts API error:", error);

    return NextResponse.json(
      { message: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}