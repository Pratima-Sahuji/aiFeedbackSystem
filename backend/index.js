const dotenv = require("dotenv");
dotenv.config(); 

const express = require("express");
const cors = require("cors");
const routes = require("./routes.js");

const app = express();

app.use(cors());
app.use(express.json());


app.get("/", (req, res) => res.send("AI Feedback Backend running"));


app.use("/", routes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
