const app = require("./app");
// CHANGE: Import from ./models, not ./config/database
const { sequelize } = require("./models"); 
const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await sequelize.authenticate();
    console.log("MySQL Connected Successfully!");

    if (process.env.DB_SYNC === "true") {
      try {
        // This temporary fix helps bypass the Foreign Key order issue
        await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
        
        // Syncing from the models/index.js ensures all relationships are known
        await sequelize.sync({ alter: true });
        
        await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
        console.log("Database synced successfully.");
      } catch (syncErr) {
        console.error("Sync Error:", syncErr);
      }
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server is live on port ${PORT}`);
    });
  } catch (err) {
    console.error("Database Connection Failed:", err);
    process.exit(1);
  }
})();