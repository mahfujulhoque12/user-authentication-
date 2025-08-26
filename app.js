require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 5000;
const dbUrl = process.env.MONGODB_URL;
const User = require("./models/user.model");

mongoose
  .connect(dbUrl)
  .then(() => console.log("MongoDB Atlas is connected"))
  .catch((err) => {
    console.log("Connection error:", err);
    process.exit(1);
  });

app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/./views/index.html");
});

//post request
app.post("/register", async (req, res) => {
  try {
    const newUser = new User(req.body);
    await newUser.save();
    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json(error);
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email });
    if (user && user.password === password) {
      res.status(200).json({ message: "valid user" });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).send(error);
  }
});
// not found route
app.use((req, res, next) => {
  res.status(404).json({
    message: "route not found",
  });
});

// handleing server error
app.use((err, req, res, next) => {
  res.status(500).json({
    message: "something is broken",
  });
});

app.listen(PORT, () => {
  console.log(`server is raning at http://localhost${PORT}`);
});
