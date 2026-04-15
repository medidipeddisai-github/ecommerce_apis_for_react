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

    // Change: Use 0.0.0.0 to ensure Render binds correctly to the network interface
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server is live on port ${PORT}`);
    });
  } catch (err) {
    console.error("Database Connection Failed:", err);
    // Don't kill the process immediately in development, 
    // but in production (Render) this helps trigger a restart.
    process.exit(1);
  }
})();
