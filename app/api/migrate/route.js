import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Post from "@/models/post";
import posts from "@/app/data/post";

export async function POST() {
  try {
    await connectDB();

    const savedPosts = await Post.insertMany(posts);

    return NextResponse.json({
      message: "Posts added successfully",
      total: savedPosts.length
    });

  } catch (error) {
    return NextResponse.json({
      message: error.message
    }, { status: 500 });
  }
}