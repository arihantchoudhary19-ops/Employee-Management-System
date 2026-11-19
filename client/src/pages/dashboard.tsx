
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet";
import { useLocation } from "wouter";

import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

import {
  CheckCircle,
  Clock,
  AlertTriangle,
  Calendar,
  Star,
  Plus,
  TrendingUp,
  Users,
  Eye,
} from "lucide-react";

import BarChart from "@/components/charts/bar-chart";
import PieChart from "@/components/charts/pie-chart";

interface Task {
  id: number | string;
  title?: string;
  status?: string;
  priority?: string;
  createdAt?: string | Date;
  dueDate?: string | Date | null;
  assignee?: {
    fullName?: string;
  } | null;
}

interface Analytics {
  progressPercentage?: string | number;
  metrics?: {
    completed?: number;
    overdue?: number;
    inProgress?: number;
    scheduled?: number;
  };
}

export default function Dashboard() {
  const [, setLocation] = useLocation();

  const { data: analytics, isLoading } = useQuery<Analytics>({
    queryKey: ["/api/analytics/dashboard"],
  });

  const { data: tasks } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: users } = useQuery({
    queryKey: ["/api/users"],
  });

  const taskList = Array.isArray(tasks) ? tasks : [];
  const userList = Array.isArray(users) ? users : [];

  const recentTasks = taskList.slice(0, 5);

  const today = new Date();

  const todayTasks = taskList.filter((task) => {
    if (!task.createdAt) return false;

    const taskDate = new Date(task.createdAt);

    return (
      !isNaN(taskDate.getTime()) &&
      taskDate.toDateString() === today.toDateString()
    );
  });

  const overdueTasks = taskList.filter((task) => {
    if (task.status === "completed") return false;

    if (task.status === "overdue") return true;

    if (!task.dueDate) return false;

    const dueDate = new Date(task.dueDate);

    if (isNaN(dueDate.getTime())) return false;

    return dueDate < today;
  });

  const progressValue = Math.min(
    100,
    Math.max(
      0,
      Number(analytics?.progressPercentage) || 0
    )
  );

  const getStatusColor = (status?: string) => {
    const colors: Record<string, string> = {
      completed: "bg-green-100 text-green-800",
      in_progress: "bg-yellow-100 text-yellow-800",
      pending: "bg-blue-100 text-blue-800",
      overdue: "bg-red-100 text-red-800",
    };

    return colors[status || ""] || "bg-gray-100 text-gray-800";
  };

  const getPriorityColor = (priority?: string) => {
    const colors: Record<string, string> = {
      high: "bg-red-100 text-red-800",
      medium: "bg-yellow-100 text-yellow-800",
      low: "bg-green-100 text-green-800",
    };

    return colors[priority || ""] || "bg-gray-100 text-gray-800";
  };

  const getStatusText = (status?: string) => {
    const statusMap: Record<string, string> = {
      completed: "Completed",
      in_progress: "In Progress",
      pending: "Scheduled",
      overdue: "Overdue",
    };

    return statusMap[status || ""] || status || "Unknown";
  };

  const getPriorityText = (priority?: string) => {
    const priorityMap: Record<string, string> = {
      high: "High",
      medium: "Medium",
      low: "Low",
    };

    return priorityMap[priority || ""] || priority || "Normal";
  };

  const formatDate = (date?: string | Date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg text-gray-700">
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Dashboard - Employee Management System</title>
        <meta
          name="description"
          content="Employee Management System dashboard showing tasks, employees, statistics and reports."
        />
      </Helmet>

      <div className="min-h-screen bg-gray-50">
        <Header />

        <div className="flex">
          <Sidebar />

          <main className="flex-1 min-w-0 p-4 md:p-6">

            {/* Dashboard Heading */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Dashboard
              </h2>

              <p className="text-gray-600">
                Overview of employees, tasks and statistics
              </p>
            </div>

            {/* Progress Overview */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex items-center justify-center">
                  <div className="relative w-32 h-32 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-primary">
                          {progressValue.toFixed(0)}%
                        </div>

                        <div className="text-sm text-gray-600">
                          Completion Rate
                        </div>
                      </div>
                    </div>

                    <Progress
                      value={progressValue}
                      className="w-32 h-32 rounded-full"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

              <Card className="border-l-4 border-green-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">
                        Completed Tasks
                      </p>

                      <p className="text-3xl font-bold text-green-600">
                        {analytics?.metrics?.completed ?? 0}
                      </p>
                    </div>

                    <div className="bg-green-100 p-3 rounded-full">
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-red-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">
                        Overdue Tasks
                      </p>

                      <p className="text-3xl font-bold text-red-600">
                        {analytics?.metrics?.overdue ?? overdueTasks.length}
                      </p>
                    </div>

                    <div className="bg-red-100 p-3 rounded-full">
                      <AlertTriangle className="h-6 w-6 text-red-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-blue-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">
                        In Progress Tasks
                      </p>

                      <p className="text-3xl font-bold text-blue-600">
                        {analytics?.metrics?.inProgress ?? 0}
                      </p>
                    </div>

                    <div className="bg-blue-100 p-3 rounded-full">
                      <Clock className="h-6 w-6 text-blue-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-yellow-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">
                        Scheduled Tasks
                      </p>

                      <p className="text-3xl font-bold text-yellow-600">
                        {analytics?.metrics?.scheduled ?? 0}
                      </p>
                    </div>

                    <div className="bg-yellow-100 p-3 rounded-full">
                      <Calendar className="h-6 w-6 text-yellow-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>

            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

              <Card>
                <CardHeader>
                  <CardTitle>Monthly Task Analysis</CardTitle>
                </CardHeader>

                <CardContent>
                  <BarChart />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Task Distribution</CardTitle>
                </CardHeader>

                <CardContent>
                  <PieChart />
                </CardContent>
              </Card>

            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => setLocation("/add-task")}
              >
                <CardContent className="p-6 text-center">
                  <Plus className="h-8 w-8 text-purple-600 mx-auto mb-2" />

                  <h3 className="font-semibold text-gray-800">
                    Add Task
                  </h3>

                  <p className="text-sm text-gray-600">
                    Create a new task
                  </p>
                </CardContent>
              </Card>

              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => setLocation("/employees")}
              >
                <CardContent className="p-6 text-center">
                  <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />

                  <h3 className="font-semibold text-gray-800">
                    Manage Employees
                  </h3>

                  <p className="text-sm text-gray-600">
                    View and manage employees
                  </p>
                </CardContent>
              </Card>

              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => setLocation("/tasks")}
              >
                <CardContent className="p-6 text-center">
                  <Eye className="h-8 w-8 text-green-600 mx-auto mb-2" />

                  <h3 className="font-semibold text-gray-800">
                    View Tasks
                  </h3>

                  <p className="text-sm text-gray-600">
                    Browse all tasks
                  </p>
                </CardContent>
              </Card>

              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => setLocation("/reports")}
              >
                <CardContent className="p-6 text-center">
                  <TrendingUp className="h-8 w-8 text-orange-600 mx-auto mb-2" />

                  <h3 className="font-semibold text-gray-800">
                    Reports
                  </h3>

                  <p className="text-sm text-gray-600">
                    View reports and analytics
                  </p>
                </CardContent>
              </Card>

            </div>

            {/* Activity Summary */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

              <Card>
                <CardContent className="p-6 text-center bg-gradient-to-br from-blue-50 to-blue-100">
                  <div className="text-3xl font-bold text-blue-600 mb-1">
                    {todayTasks.length}
                  </div>

                  <div className="text-sm text-blue-800 font-medium">
                    Today's Tasks
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center bg-gradient-to-br from-red-50 to-red-100">
                  <div className="text-3xl font-bold text-red-600 mb-1">
                    {overdueTasks.length}
                  </div>

                  <div className="text-sm text-red-800 font-medium">
                    Overdue Tasks
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center bg-gradient-to-br from-green-50 to-green-100">
                  <div className="text-3xl font-bold text-green-600 mb-1">
                    {userList.length}
                  </div>

                  <div className="text-sm text-green-800 font-medium">
                    Total Employees
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center bg-gradient-to-br from-purple-50 to-purple-100">
                  <div className="text-3xl font-bold text-purple-600 mb-1">
                    {taskList.length}
                  </div>

                  <div className="text-sm text-purple-800 font-medium">
                    Total Tasks
                  </div>
                </CardContent>
              </Card>

            </div>

            {/* Recent Tasks Table */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Recent Tasks</CardTitle>

                  <Button
                    variant="ghost"
                    onClick={() => setLocation("/tasks")}
                  >
                    View All
                  </Button>
                </div>
              </CardHeader>

              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">

                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          #
                        </th>

                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Task
                        </th>

                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Date
                        </th>

                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Priority
                        </th>

                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Status
                        </th>

                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Assignee
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200">

                      {recentTasks.length > 0 ? (
                        recentTasks.map((task, index) => (
                          <tr
                            key={task.id}
                            className="hover:bg-gray-50"
                          >
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {index + 1}
                            </td>

                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <Star className="h-4 w-4 text-yellow-400" />

                                <span className="text-sm font-medium text-gray-900">
                                  {task.title || "Untitled Task"}
                                </span>
                              </div>
                            </td>

                            <td className="px-6 py-4 text-sm text-gray-600">
                              {formatDate(task.createdAt)}
                            </td>

                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(task.priority)}`}
                              >
                                {getPriorityText(task.priority)}
                              </span>
                            </td>

                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(task.status)}`}
                              >
                                {getStatusText(task.status)}
                              </span>
                            </td>

                            <td className="px-6 py-4 text-sm text-gray-600">
                              {task.assignee?.fullName || "Not assigned"}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-8 text-center text-gray-500"
                          >
                            No tasks available.
                          </td>
                        </tr>
                      )}

                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

          </main>
        </div>
      </div>
    </>
  );
}
