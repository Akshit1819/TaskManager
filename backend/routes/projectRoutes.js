const router = require("express").Router();
const db = require("../config/db");
const auth = require("../middleware/authMiddleware");

router.post("/", auth, (req, res) => {
  const { title } = req.body;

  db.run(
    `
    INSERT INTO projects (title)
    VALUES (?)
  `,
    [title],
    function (err) {
      if (err) {
        return res.status(400).json(err);
      }

      res.json({
        id: this.lastID,
        title
      });
    }
  );
});

router.get("/", auth, (req, res) => {
  db.all(
    `
    SELECT * FROM projects
  `,
    [],
    (err, rows) => {
      res.json(rows);
    }
  );
});

module.exports = router;