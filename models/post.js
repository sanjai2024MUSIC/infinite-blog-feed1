import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
  id: Number,
  title: {
    type: String,
    required: true
  },
  slug: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  content: {
    type: String
  }
});

const Post = mongoose.models.Post ||
  mongoose.model("Post", postSchema);

export default Post;