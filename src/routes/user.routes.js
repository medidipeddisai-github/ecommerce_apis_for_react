const express = require("express");
const router = express.Router();

const authController = require("../controllers/user.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password", authController.resetPassword);

// ADMIN ONLY
router.get(
  "/admin/dashboard",
  authenticate,
  authorize("admin"),
  (req, res) => {
    res.json({ message: "Admin dashboard" });
  }
);

// USER ONLY
router.get(
  "/user/home",
  authenticate,
  authorize("user"),
  (req, res) => {
    res.json({ message: "User home" });
  }
);

// VENDOR ONLY
router.get(
  "/vendor/panel",
  authenticate,
  authorize("vendor"),
  (req, res) => {
    res.json({ message: "Vendor panel" });
  }
);

module.exports = router;


// const express = require("express");
// const router = express.Router();
// const userController = require("../controllers/user.controller");

// router.post("/", userController.createUser);
// router.get("/", userController.getUsers);
// router.get("/:id", userController.getUser);
// router.put("/:id", userController.updateUser);
// router.delete("/:id", userController.deleteUser);

// module.exports = router;
