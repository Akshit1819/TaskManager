const router = require("express").Router();
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  const hashed = await bcrypt.hash(password, 10);

  db.run(
    `
    INSERT INTO users (name, email, password)
    VALUES (?, ?, ?)
  `,
    [name, email, hashed],
    function (err) {
      if (err) {
        return res.status(400).json(err);
      }

      res.json({
        msg: "User Registered"
      });
    }
  );
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.get(
    `
    SELECT * FROM users WHERE email = ?
  `,
    [email],
    async (err, user) => {
      if (!user) {
        return res.status(400).json({
          msg: "User not found"
        });
      }

      const match = await bcrypt.compare(
        password,
        user.password
      );

      if (!match) {
        return res.status(400).json({
          msg: "Wrong Password"
        });
      }

      const token = jwt.sign(
        {
          id: user.id
        },
        process.env.JWT_SECRET
      );

      res.json({
        token,
        user
      });
    }
  );
});

module.exports = router;