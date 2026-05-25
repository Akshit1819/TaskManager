const router = require("express").Router();
const db = require("../config/db");
const auth = require("../middleware/authMiddleware");

router.post("/", auth, (req, res) => {
  const { text, userId, taskId } = req.body;

  db.run(
    `
    INSERT INTO comments
    (text, userId, taskId)
    VALUES (?, ?, ?)
  `,
    [text, userId, taskId],
    function (err) {
      if (err) {
        return res.status(400).json(err);
      }

      res.json({
        msg: "Comment Added"
      });
    }
  );
});

router.get("/:taskId", auth, (req, res) => {
  db.all(
    `
    SELECT comments.*, users.name
    FROM comments
    JOIN users ON comments.userId = users.id
    WHERE taskId = ?
  `,
    [req.params.taskId],
    (err, rows) => {
      res.json(rows);
    }
  );
});

module.exports = router;