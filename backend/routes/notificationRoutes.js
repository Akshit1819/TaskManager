const router = require("express").Router();

const db = require("../config/db");

const auth = require("../middleware/authMiddleware");

router.get("/", auth, (req, res) => {

  db.all(
    `
    SELECT *
    FROM notifications
    WHERE userId = ?
    ORDER BY id DESC
  `,
    [req.user.id],
    (err, rows) => {
      res.json(rows);
    }
  );

});

module.exports = router;