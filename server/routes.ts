
import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertTaskSchema,
  insertUserSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const getValidId = (id: string): number | null => {
    const parsedId = Number(id);

    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      return null;
    }

    return parsedId;
  };

  const safeUser = (user: any) => {
    if (!user) return null;

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  };

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body || {};

      if (!username || !password) {
        return res.status(400).json({
          message: "Username and password are required.",
        });
      }

      const user = await storage.getUserByUsername(username);

      if (!user || user.password !== password) {
        return res.status(401).json({
          message: "Invalid username or password.",
        });
      }

      return res.json({
        user: safeUser(user),
      });
    } catch (error) {
      console.error("Login Error:", error);

      return res.status(500).json({
        message: "Internal server error.",
      });
    }
  });

  app.get("/api/users", async (_req: Request, res: Response) => {
    try {
      const users = await storage.getAllUsers();

      return res.json(users.map((user) => safeUser(user)));
    } catch (error) {
      console.error("Get Users Error:", error);

      return res.status(500).json({
        message: "Unable to retrieve users.",
      });
    }
  });

  app.post("/api/users", async (req: Request, res: Response) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);

      return res.status(201).json(safeUser(user));
    } catch (error: any) {
      console.error("Create User Error:", error);

      return res.status(400).json({
        message: "Invalid user data.",
        errors: error?.issues || undefined,
      });
    }
  });

  app.get("/api/tasks", async (_req: Request, res: Response) => {
    try {
      const tasks = await storage.getAllTasks();
      const users = await storage.getAllUsers();

      const tasksWithAssignee = tasks.map((task) => {
        const assignee = users.find(
          (user) => user.id === task.assigneeId
        );

        return {
          ...task,
          assignee: safeUser(assignee),
        };
      });

      return res.json(tasksWithAssignee);
    } catch (error) {
      console.error("Get Tasks Error:", error);

      return res.status(500).json({
        message: "Unable to retrieve tasks.",
      });
    }
  });

  app.get("/api/tasks/:id", async (req: Request, res: Response) => {
    try {
      const id = getValidId(req.params.id);

      if (id === null) {
        return res.status(400).json({
          message: "Invalid task ID.",
        });
      }

      const task = await storage.getTask(id);

      if (!task) {
        return res.status(404).json({
          message: "Task not found.",
        });
      }

      const assignee = task.assigneeId
        ? await storage.getUser(task.assigneeId)
        : null;

      return res.json({
        ...task,
        assignee: safeUser(assignee),
      });
    } catch (error) {
      console.error("Get Task Error:", error);

      return res.status(500).json({
        message: "Unable to retrieve task.",
      });
    }
  });

  app.post("/api/tasks", async (req: Request, res: Response) => {
    try {
      const taskData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(taskData);

      return res.status(201).json(task);
    } catch (error: any) {
      console.error("Create Task Error:", error);

      return res.status(400).json({
        message: "Invalid task data.",
        errors: error?.issues || undefined,
      });
    }
  });

  app.put("/api/tasks/:id", async (req: Request, res: Response) => {
    try {
      const id = getValidId(req.params.id);

      if (id === null) {
        return res.status(400).json({
          message: "Invalid task ID.",
        });
      }

      const updates = insertTaskSchema.partial().parse(req.body);
      const task = await storage.updateTask(id, updates);

      if (!task) {
        return res.status(404).json({
          message: "Task not found.",
        });
      }

      return res.json(task);
    } catch (error: any) {
      console.error("Update Task Error:", error);

      return res.status(400).json({
        message: "Unable to update task. Please check the provided data.",
        errors: error?.issues || undefined,
      });
    }
  });

  app.delete("/api/tasks/:id", async (req: Request, res: Response) => {
    try {
      const id = getValidId(req.params.id);

      if (id === null) {
        return res.status(400).json({
          message: "Invalid task ID.",
        });
      }

      const deleted = await storage.deleteTask(id);

      if (!deleted) {
        return res.status(404).json({
          message: "Task not found.",
        });
      }

      return res.json({
        message: "Task deleted successfully.",
      });
    } catch (error) {
      console.error("Delete Task Error:", error);

      return res.status(500).json({
        message: "Unable to delete task.",
      });
    }
  });

  app.get(
    "/api/analytics/dashboard",
    async (_req: Request, res: Response) => {
      try {
        const tasks = await storage.getAllTasks();
        const now = new Date();

        const completed = tasks.filter(
          (task) => task.status === "completed"
        ).length;

        const overdue = tasks.filter((task) => {
          if (task.status === "completed") return false;
          if (task.status === "overdue") return true;
          if (!task.dueDate) return false;

          const dueDate = new Date(task.dueDate);

          return (
            !isNaN(dueDate.getTime()) &&
            dueDate < now
          );
        }).length;

        const inProgress = tasks.filter(
          (task) => task.status === "in_progress"
        ).length;

        const scheduled = tasks.filter(
          (task) => task.status === "pending"
        ).length;

        const total = tasks.length;

        const progressPercentage =
          total > 0
            ? ((completed / total) * 100).toFixed(1)
            : "0";

        return res.json({
          metrics: {
            completed,
            overdue,
            inProgress,
            scheduled,
            total,
          },
          progressPercentage,
        });
      } catch (error) {
        console.error("Dashboard Analytics Error:", error);

        return res.status(500).json({
          message: "Unable to retrieve dashboard analytics.",
        });
      }
    }
  );

  const httpServer = createServer(app);

  return httpServer;
}
