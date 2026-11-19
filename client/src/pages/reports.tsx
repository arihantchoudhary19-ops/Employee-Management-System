
import { Helmet } from "react-helmet";
import { useQuery } from "@tanstack/react-query";

import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import {
  Download,
  Eye,
  Search,
  TrendingUp,
  Users,
  FileText,
  Calendar,
} from "lucide-react";

import { useToast } from "@/hooks/use-toast";

import BarChart from "@/components/charts/bar-chart";
import PieChart from "@/components/charts/pie-chart";

export default function Reports() {
  const { toast } = useToast();

  // Fetch Tasks
  const { data: tasks } = useQuery<any[]>({
    queryKey: ["/api/tasks"],
  });

  // Fetch Employees
  const { data: users } = useQuery<any[]>({
    queryKey: ["/api/users"],
  });

  // Export Data to CSV
  const exportToCSV = (data: any[], filename: string) => {
    if (!Array.isArray(data) || data.length === 0) {
      toast({
        title: "No Data Available",
        description: "There is no data available to generate this report.",
        variant: "destructive",
      });
      return;
    }

    const headers = Object.keys(data[0]);

    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = String(row[header] ?? "").replace(/"/g, '""');
            return `"${value}"`;
          })
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}.csv`);
    link.style.visibility = "hidden";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    toast({
      title: "Report Exported Successfully",
      description: `${filename}.csv has been saved to your device.`,
    });
  };

  // Export Tasks Report
  const exportTasksReport = () => {
    if (!Array.isArray(tasks)) return;

    const reportData = tasks.map((task: any) => ({
      "Task ID": task.id,
      "Task Name": task.title,
      "Description": task.description || "Not Available",

      "Status":
        task.status === "completed"
          ? "Completed"
          : task.status === "in_progress"
          ? "In Progress"
          : task.status === "overdue"
          ? "Overdue"
          : "Pending",

      "Priority":
        task.priority === "high"
          ? "High"
          : task.priority === "medium"
          ? "Medium"
          : "Low",

      "Progress": `${task.progress || 0}%`,
      "Assigned To": task.assigneeId || "Not Assigned",

      "Created Date": task.createdAt
        ? new Date(task.createdAt).toLocaleDateString("en-IN")
        : "Not Available",

      "Due Date": task.dueDate
        ? new Date(task.dueDate).toLocaleDateString("en-IN")
        : "Not Specified",
    }));

    const date = new Date().toISOString().slice(0, 10);

    exportToCSV(reportData, `Tasks_Report_${date}`);
  };

  // Export Employees Report
  const exportUsersReport = () => {
    if (!Array.isArray(users)) return;

    const reportData = users.map((user: any) => ({
      "Employee ID": user.id,
      "Full Name": user.fullName,
      "Username": user.username,
      "Email Address": user.email,

      "Role":
        user.role === "admin"
          ? "Administrator"
          : user.role === "manager"
          ? "Manager"
          : "Employee",

      "Registration Date": user.joinedAt
        ? new Date(user.joinedAt).toLocaleDateString("en-IN")
        : "Not Available",
    }));

    const date = new Date().toISOString().slice(0, 10);

    exportToCSV(reportData, `Employees_Report_${date}`);
  };

  // Export Performance Report
  const exportPerformanceReport = () => {
    if (!Array.isArray(tasks) || tasks.length === 0) {
      toast({
        title: "No Task Data Available",
        description: "Add some tasks before generating the performance report.",
        variant: "destructive",
      });
      return;
    }

    const completedTasks = tasks.filter(
      (task: any) => task.status === "completed"
    ).length;

    const inProgressTasks = tasks.filter(
      (task: any) => task.status === "in_progress"
    ).length;

    const overdueTasks = tasks.filter(
      (task: any) => task.status === "overdue"
    ).length;

    const pendingTasks = tasks.filter(
      (task: any) => task.status === "pending"
    ).length;

    const totalTasks = tasks.length;

    const reportData = [
      {
        "Metric": "Completed Tasks",
        "Count": completedTasks,
        "Percentage": `${((completedTasks / totalTasks) * 100).toFixed(1)}%`,
      },
      {
        "Metric": "Tasks In Progress",
        "Count": inProgressTasks,
        "Percentage": `${((inProgressTasks / totalTasks) * 100).toFixed(1)}%`,
      },
      {
        "Metric": "Overdue Tasks",
        "Count": overdueTasks,
        "Percentage": `${((overdueTasks / totalTasks) * 100).toFixed(1)}%`,
      },
      {
        "Metric": "Pending Tasks",
        "Count": pendingTasks,
        "Percentage": `${((pendingTasks / totalTasks) * 100).toFixed(1)}%`,
      },
    ];

    const date = new Date().toISOString().slice(0, 10);

    exportToCSV(reportData, `Performance_Report_${date}`);
  };

  // Report Cards
  const reportCards = [
    {
      title: "Monthly Performance Report",
      description: "Complete analysis of achievements and performance.",
      icon: TrendingUp,
      color: "green",
      action: "download",
      onClick: exportPerformanceReport,
    },
    {
      title: "Tasks Report",
      description: "All tasks with their detailed information.",
      icon: FileText,
      color: "blue",
      action: "download",
      onClick: exportTasksReport,
    },
    {
      title: "Employees Report",
      description: "Employee information and assigned roles.",
      icon: Users,
      color: "purple",
      action: "download",
      onClick: exportUsersReport,
    },
    {
      title: "Daily Quick Report",
      description: "A quick summary of daily activities.",
      icon: Calendar,
      color: "yellow",
      action: "view",
      onClick: () => {
        const today = new Date().toLocaleDateString("en-IN");

        toast({
          title: "Daily Report",
          description: `Quick report for ${today}. This feature is under development.`,
        });
      },
    },
  ];

  // Report Card Colors
  const getColorClasses = (color: string) => {
    const colorMap = {
      green: {
        border: "border-green-200",
        bg: "bg-green-100",
        text: "text-green-600",
        button: "bg-green-500 hover:bg-green-600",
      },

      blue: {
        border: "border-blue-200",
        bg: "bg-blue-100",
        text: "text-blue-600",
        button: "bg-blue-500 hover:bg-blue-600",
      },

      yellow: {
        border: "border-yellow-200",
        bg: "bg-yellow-100",
        text: "text-yellow-600",
        button: "bg-yellow-500 hover:bg-yellow-600",
      },

      purple: {
        border: "border-purple-200",
        bg: "bg-purple-100",
        text: "text-purple-600",
        button: "bg-purple-500 hover:bg-purple-600",
      },
    };

    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  // Report Button Text
  const getButtonText = (action: string) => {
    const actionMap = {
      download: "Download Report",
      view: "View Report",
      browse: "Browse",
    };

    return actionMap[action as keyof typeof actionMap] || "View";
  };

  // Report Button Icons
  const getButtonIcon = (action: string) => {
    const iconMap = {
      download: Download,
      view: Eye,
      browse: Search,
    };

    return iconMap[action as keyof typeof iconMap] || Eye;
  };

  return (
    <>
      <Helmet>
        <title>Reports & Analytics - Employee Management System</title>

        <meta
          name="description"
          content="Detailed reports and analytics for task performance and employee productivity."
        />
      </Helmet>

      <div className="min-h-screen bg-gray-50">
        <Header />

        <div className="flex">
          <Sidebar />

          <main className="flex-1 p-6">

            {/* Page Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Reports & Analytics
              </h2>

              <p className="text-gray-600">
                Detailed reports on task performance and team productivity.
              </p>
            </div>

            {/* Report Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {reportCards.map((report, index) => {
                const colors = getColorClasses(report.color);
                const ButtonIcon = getButtonIcon(report.action);

                return (
                  <Card
                    key={index}
                    className={`border-2 ${colors.border}`}
                  >
                    <CardContent className="p-6">
                      <div className="text-center">

                        <div
                          className={`${colors.bg} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4`}
                        >
                          <report.icon
                            className={`h-8 w-8 ${colors.text}`}
                          />
                        </div>

                        <h3 className="text-lg font-semibold text-gray-800 mb-2">
                          {report.title}
                        </h3>

                        <p className="text-sm text-gray-600 mb-4">
                          {report.description}
                        </p>

                        <Button
                          className={`w-full ${colors.button} text-white text-sm`}
                          onClick={report.onClick}
                        >
                          <ButtonIcon className="h-4 w-4 mr-2" />
                          {getButtonText(report.action)}
                        </Button>

                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Detailed Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* Monthly Productivity Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Productivity</CardTitle>
                </CardHeader>

                <CardContent>
                  <BarChart />
                </CardContent>
              </Card>

              {/* Task Distribution Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Task Distribution by Team</CardTitle>
                </CardHeader>

                <CardContent>
                  <PieChart />
                </CardContent>
              </Card>

            </div>
          </main>
        </div>
      </div>
    </>
  );
}
