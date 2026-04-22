import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import "dotenv/config";

const PORT = process.env.PORT;

connectDB();
app.listen(PORT, () => {
  console.log(`Server started on the port ${PORT}`);
});
