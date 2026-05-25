import React, { useEffect, useState } from "react";
import API from "./api";
import "./App.css";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

function App() {

  const [user, setUser] = useState(null);

  const [projects, setProjects] = useState([]);

  const [tasks, setTasks] = useState([]);

  const [comments, setComments] = useState([]);

  const [notifications, setNotifications] =
    useState([]);

  const [projectTitle, setProjectTitle] =
    useState("");

  const [taskTitle, setTaskTitle] =
    useState("");

  const [taskDescription,
    setTaskDescription] = useState("");

  const [assignedTo, setAssignedTo] =
    useState("");

  const [commentText, setCommentText] =
    useState("");

  const [selectedProject,
    setSelectedProject] = useState(null);

  const [selectedTask,
    setSelectedTask] = useState(null);

  const [isLoginMode,
    setIsLoginMode] = useState(true);

  const [authData, setAuthData] =
    useState({
      name: "",
      email: "",
      password: ""
    });

  useEffect(() => {

    const token =
      localStorage.getItem("token");

    if (token) {

      loadProjects();

      loadNotifications();

      setUser({
        name: "User"
      });

    }

    socket.on("notification", (data) => {

      alert(data.message);

      loadNotifications();

    });

    socket.on("newComment", () => {

      if (selectedTask) {
        loadComments(selectedTask);
      }

    });

    return () => {

      socket.off("notification");

      socket.off("newComment");

    };

  }, [selectedTask]);

  const register = async () => {

    try {

      await API.post(
        "/auth/register",
        authData
      );

      alert(
        "Registered Successfully!"
      );

      setIsLoginMode(true);

    } catch (error) {

      console.log(error);

      alert("Registration Failed");

    }

  };

  const login = async () => {

    try {

      const res = await API.post(
        "/auth/login",
        authData
      );

      localStorage.setItem(
        "token",
        res.data.token
      );

      setUser(res.data.user);

      loadProjects();

      loadNotifications();

    } catch (error) {

      console.log(error);

      alert("Login Failed");

    }

  };

  const logout = () => {

    localStorage.removeItem("token");

    setUser(null);

    setProjects([]);

    setTasks([]);

    setComments([]);

    setNotifications([]);

    setSelectedProject(null);

    setSelectedTask(null);

  };

  const loadProjects = async () => {

    try {

      const res =
        await API.get("/projects");

      setProjects(res.data);

    } catch (error) {

      console.log(error);

    }

  };

  const loadNotifications =
    async () => {

      try {

        const res =
          await API.get(
            "/notifications"
          );

        setNotifications(res.data);

      } catch (error) {

        console.log(error);

      }

    };

  const createProject = async () => {

    if (!projectTitle) return;

    try {

      await API.post("/projects", {
        title: projectTitle
      });

      setProjectTitle("");

      loadProjects();

    } catch (error) {

      console.log(error);

    }

  };

  const loadTasks = async (projectId) => {

    try {

      setSelectedProject(projectId);

      setSelectedTask(null);

      const res =
        await API.get(
          `/tasks/${projectId}`
        );

      setTasks(res.data);

    } catch (error) {

      console.log(error);

    }

  };

  const createTask = async () => {

    if (!taskTitle || !selectedProject)
      return;

    try {

      await API.post("/tasks", {

        title: taskTitle,

        description: taskDescription,

        projectId: selectedProject,

        assignedTo

      });

      socket.emit("notification", {

        message:
          "New Task Assigned"

      });

      setTaskTitle("");

      setTaskDescription("");

      setAssignedTo("");

      loadTasks(selectedProject);

    } catch (error) {

      console.log(error);

    }

  };

  const updateTaskStatus =
    async (taskId, status) => {

      try {

        await API.put(
          `/tasks/${taskId}`,
          { status }
        );

        loadTasks(selectedProject);

      } catch (error) {

        console.log(error);

      }

    };

  const loadComments = async (taskId) => {

    try {

      setSelectedTask(taskId);

      const res =
        await API.get(
          `/comments/${taskId}`
        );

      setComments(res.data);

    } catch (error) {

      console.log(error);

    }

  };

  const addComment = async () => {

    if (!commentText || !selectedTask)
      return;

    try {

      await API.post("/comments", {

        text: commentText,

        userId: user?.id,

        taskId: selectedTask

      });

      socket.emit("newComment");

      setCommentText("");

      loadComments(selectedTask);

    } catch (error) {

      console.log(error);

    }

  };

  const getStatusClass = (status) => {

    if (status === "Completed")
      return "status-completed";

    if (status === "In Progress")
      return "status-progress";

    return "status-pending";

  };

  return (

    <div className="app-container">

      <header className="app-header">

        <h1>ProjectFlow</h1>

        {user && (

          <div className="user-profile">

            <span>
              Welcome back, {user.name}
            </span>

            <button
              className="secondary small"
              onClick={logout}
            >
              Logout
            </button>

          </div>

        )}

      </header>

      {!user ? (

        <div className="auth-wrapper">

          <div className="auth-box">

            <h2>
              {isLoginMode
                ? "Welcome Back"
                : "Create Account"}
            </h2>

            <p className="subtitle">

              {isLoginMode
                ? "Log in to manage your projects"
                : "Sign up to get started"}

            </p>

            {!isLoginMode && (

              <input
                type="text"
                placeholder="Full Name"
                onChange={(e) =>
                  setAuthData({
                    ...authData,
                    name: e.target.value
                  })
                }
              />

            )}

            <input
              type="email"
              placeholder="Email Address"
              onChange={(e) =>
                setAuthData({
                  ...authData,
                  email: e.target.value
                })
              }
            />

            <input
              type="password"
              placeholder="Password"
              onChange={(e) =>
                setAuthData({
                  ...authData,
                  password: e.target.value
                })
              }
            />

            {isLoginMode ? (

              <div className="auth-actions">

                <button
                  className="primary-btn full-width"
                  onClick={login}
                >
                  Login
                </button>

                <p className="toggle-auth">

                  Don't have an account?

                  <span
                    onClick={() =>
                      setIsLoginMode(false)
                    }
                  >
                    {" "}Sign up
                  </span>

                </p>

              </div>

            ) : (

              <div className="auth-actions">

                <button
                  className="primary-btn full-width"
                  onClick={register}
                >
                  Register
                </button>

                <p className="toggle-auth">

                  Already have an account?

                  <span
                    onClick={() =>
                      setIsLoginMode(true)
                    }
                  >
                    {" "}Log in
                  </span>

                </p>

              </div>

            )}

          </div>

        </div>

      ) : (

        <main className="dashboard-grid">

          {/* Projects */}

          <section className="dashboard-column">

            <h2 className="column-header">
              📋 Projects
            </h2>

            <div className="input-group">

              <input
                type="text"
                placeholder="New project title..."
                value={projectTitle}
                onChange={(e) =>
                  setProjectTitle(
                    e.target.value
                  )
                }
              />

              <button onClick={createProject}>
                Add
              </button>

            </div>

            <div className="list-container">

              {projects.map((project) => (

                <div
                  key={project.id}
                  className={`card ${
                    selectedProject === project.id
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    loadTasks(project.id)
                  }
                >

                  <h3>{project.title}</h3>

                  <span className="open-indicator">
                    View Tasks →
                  </span>

                </div>

              ))}

            </div>

          </section>

          {/* Tasks */}

          {selectedProject && (

            <section className="dashboard-column">

              <h2 className="column-header">
                ✅ Tasks
              </h2>

              <div className="input-group">

                <input
                  type="text"
                  placeholder="Task title..."
                  value={taskTitle}
                  onChange={(e) =>
                    setTaskTitle(
                      e.target.value
                    )
                  }
                />

                <input
                  type="text"
                  placeholder="Task Description"
                  value={taskDescription}
                  onChange={(e) =>
                    setTaskDescription(
                      e.target.value
                    )
                  }
                />

                <input
                  type="number"
                  placeholder="Assign User ID"
                  value={assignedTo}
                  onChange={(e) =>
                    setAssignedTo(
                      e.target.value
                    )
                  }
                />

                <button onClick={createTask}>
                  Add
                </button>

              </div>

              <div className="list-container">

                {tasks.map((task) => (

                  <div
                    key={task.id}
                    className={`card task-card ${
                      selectedTask === task.id
                        ? "active"
                        : ""
                    }`}
                    onClick={() =>
                      loadComments(task.id)
                    }
                  >

                    <div className="task-header">

                      <h3>{task.title}</h3>

                      <span
                        className={`status-badge ${getStatusClass(task.status)}`}
                      >
                        {task.status}
                      </span>

                    </div>

                    <p>{task.description}</p>

                    <p>
                      Assigned To:
                      {" "}
                      {task.assignedUser ||
                        "Unassigned"}
                    </p>

                    <div className="card-actions">

                      <button
                        className="secondary outline"
                        onClick={(e) => {

                          e.stopPropagation();

                          updateTaskStatus(
                            task.id,
                            "In Progress"
                          );

                        }}
                      >
                        In Progress
                      </button>

                      <button
                        className="success outline"
                        onClick={(e) => {

                          e.stopPropagation();

                          updateTaskStatus(
                            task.id,
                            "Completed"
                          );

                        }}
                      >
                        Complete
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            </section>

          )}

          {/* Comments */}

          {selectedTask && (

            <section className="dashboard-column">

              <h2 className="column-header">
                💬 Comments
              </h2>

              <div className="list-container comments-container">

                {comments.map((comment) => (

                  <div
                    key={comment.id}
                    className="comment-bubble"
                  >

                    <div className="comment-avatar">

                      {comment.name?.charAt(0) ||
                        "U"}

                    </div>

                    <div className="comment-content">

                      <strong>
                        {comment.name}
                      </strong>

                      <p>{comment.text}</p>

                    </div>

                  </div>

                ))}

              </div>

              <div className="comment-input-area">

                <input
                  type="text"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) =>
                    setCommentText(
                      e.target.value
                    )
                  }
                />

                <button
                  className="primary-btn full-width"
                  onClick={addComment}
                >
                  Post Comment
                </button>

              </div>

            </section>

          )}

          {/* Notifications */}

          <section className="dashboard-column">

            <h2 className="column-header">
              🔔 Notifications
            </h2>

            <div className="list-container">

              {notifications.map((note) => (

                <div
                  key={note.id}
                  className="card"
                >
                  {note.message}
                </div>

              ))}

            </div>

          </section>

        </main>

      )}

    </div>

  );

}

export default App;