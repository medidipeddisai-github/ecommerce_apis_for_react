const app = require("./app");
const sequelize = require("./config/database");
const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await sequelize.authenticate();
    console.log("MySQL Connected Successfully!");

    if (process.env.DB_SYNC === "true") {
      await sequelize.sync({ alter: true });
      console.log("Database synced successfully.");
    }

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Database Connection Failed:", err);
    process.exit(1);
  }
})();
