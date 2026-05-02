import mongoose from "mongoose";

export const connectdb = async () => {
  await mongoose
    .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/foodiehub")
    .then(() => console.log("DB connected."))
    .catch((err) => console.log("DB connection error:", err));
};
