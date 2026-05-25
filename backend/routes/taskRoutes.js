const router = require("express").Router();
const db = require("../config/db");
const auth = require("../middleware/authMiddleware");

router.post("/", auth, (req, res) => {

  const {
    title,
    description,
    projectId,
    assignedTo
  } = req.body;

  db.run(
    `
    INSERT INTO tasks
    (title, description, projectId, assignedTo)
    VALUES (?, ?, ?, ?)
  `,
    [
      title,
      description,
      projectId,
      assignedTo
    ],
    function (err) {

      if (err) {
        return res.status(400).json(err);
      }

      if (assignedTo) {

        db.run(
          `
          INSERT INTO notifications
          (message, userId)
          VALUES (?, ?)
        `,
          [
            `You were assigned task: ${title}`,
            assignedTo
          ]
        );
      }

      res.json({
        id: this.lastID,
        title
      });
    }
  );
});

router.get("/:projectId", auth, (req, res) => {

  db.all(
    `
    SELECT tasks.*, users.name as assignedUser
    FROM tasks
    LEFT JOIN users
    ON tasks.assignedTo = users.id
    WHERE projectId = ?
  `,
    [req.params.projectId],
    (err, rows) => {
      res.json(rows);
    }
  );
});

router.put("/:id", auth, (req, res) => {

  const { status } = req.body;

  db.run(
    `
    UPDATE tasks
    SET status = ?
    WHERE id = ?
  `,
    [status, req.params.id],
    function () {

      res.json({
        msg: "Task Updated"
      });

    }
  );
});

module.exports = router;