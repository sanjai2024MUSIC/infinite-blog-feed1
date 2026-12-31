
import { NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import connectDB from "@/lib/mongodb";
import User from "@/models/user";
import jwt from "jsonwebtoken";

const client = new OAuth2Client(
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
);

export async function POST(request) {
  try {
    const { credential } = await request.json();

    if (!credential) {
      return NextResponse.json(
        { message: "Google credential is missing" },
        { status: 400 }
      );
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email || !payload.sub || payload.email_verified !== true) {
      return NextResponse.json(
        { message: "Google account verification failed" },
        { status: 401 }
      );
    }

    await connectDB();

    let user = await User.findOne({
      googleId: payload.sub
    });

    if (!user) {
      const existingUser = await User.findOne({
        email: payload.email.toLowerCase()
      });

      if (existingUser) {
        return NextResponse.json(
          {
            message:
              "This email already has an account. Please log in using your existing login method."
          },
          { status: 409 }
        );
      }

      user = await User.create({
        name: payload.name || payload.email,
        email: payload.email.toLowerCase(),
        googleId: payload.sub,
        authProvider: "google",
        password: null
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    const response = NextResponse.json({
      message: "Google login successful"
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/"
    });

    return response;

  } catch (error) {
    console.error("GOOGLE LOGIN ERROR:", error);

    return NextResponse.json(
      { message: "Google login failed" },
      { status: 500 }
    );
  }
}
