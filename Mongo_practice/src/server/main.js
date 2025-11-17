import express from "express";
import ViteExpress from "vite-express";
import mongoose from "mongoose";

mongoose.connect("mongodb://127.0.0.1:27017/university")

const PostSchema = new mongoose.Schema({
  title: String,
  author: String,
  body: String,
  date: {
    type: Date,
    default: Date.now
  },
  hidden: {
    type: Boolean,
    default: false
  } 
})

const PostModel = mongoose.model("Post", PostSchema);

/*const post1 = new PostModel({
  title: "My first post",
  author: "John Doe",
  body: "This is the body of the first post"
})*/

/*PostModel.find({}).then(post => {
  console.log("All Posts:", post);
})

/*post1.save().then(() => {
  console.log("Post saved successfully!");
}).catch((err) => {
  console.error("Error saving post:", err);
});*/

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json())

app.get("/hello", (req, res) => {
  res.send("Hello Vite + React!");
});

app.get("/api/posts", async (req, res) => {
  try {
    const posts = await PostModel.find({});
    res.json(posts);
  } catch (err) {
    console.error("Error fetching posts", err);
    res.status(500).json({ message: "Failed to fetch posts" });
  }
});

app.post("/api/posts", async (req, res) => {
  const { title, author, body } = req.body;
  if (!title || !author || !body) {
    return res.status(400).json({ message: "title, author and body are required" });
  }
  try {
    const newPost = new PostModel({ title, author, body });
    await newPost.save();
    res.status(201).json(newPost);
  } catch (err) {
    console.error("Error creating post", err);
    res.status(500).json({ message: "Failed to create post" });
  }
});

app.put("/api/posts/:id", async (req, res) => {
  const { id } = req.params;
  const { title, author, body } = req.body;
  if (!title || !author || !body) {
    return res.status(400).json({ message: "title, author and body are required" });
  }
  try {
    const updated = await PostModel.findByIdAndUpdate(
      id,
      { title, author, body, date: new Date() },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json(updated);
  } catch (err) {
    console.error("Error updating post", err);
    res.status(500).json({ message: "Failed to update post" });
  }
});

app.delete("/api/posts/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await PostModel.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json({ message: "Post deleted" });
  } catch (err) {
    console.error("Error deleting post", err);
    res.status(500).json({ message: "Failed to delete post" });
  }
});

ViteExpress.listen(app, 3000, () =>
  console.log("Server is listening on port 3000..."),
);
