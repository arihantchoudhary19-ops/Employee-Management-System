
import { useState } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { Helmet } from "react-helmet";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  Upload,
  FileSpreadsheet,
  Info,
} from "lucide-react";

import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Task validation schema
const taskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required"),

  description: z.string().optional(),

  priority: z.enum(["high", "medium", "low"], {
    required_error: "Priority is required",
  }),

  status: z.enum(
    ["pending", "in_progress", "completed", "overdue"],
    {
      required_error: "Status is required",
    }
  ),

  assigneeId: z.number().optional(),

  progress: z.number().min(0).max(100).default(0),
});

type TaskFormData = z.infer<typeof taskSchema>;

interface Employee {
  id: number | string;
  fullName: string;
  email: string;
}

export default function AddTask() {
  const [, setLocation] = useLocation();

  const [isFileUpload, setIsFileUpload] = useState(true);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch employees
  const { data: users } = useQuery<Employee[]>({
    queryKey: ["/api/users"],
  });

  const employeeList = Array.isArray(users) ? users : [];

  // Form configuration
  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),

    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      status: "pending",
      progress: 0,
    },
  });

  // Create task API mutation
  const createTaskMutation = useMutation({
    mutationFn: async (data: TaskFormData) => {
      await apiRequest("POST", "/api/tasks", data);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/tasks"],
      });

      queryClient.invalidateQueries({
        queryKey: ["/api/analytics/dashboard"],
      });

      toast({
        title: "Task Created Successfully",
        description: "The new task has been added to the system.",
      });

      setLocation("/tasks");
    },

    onError: (error: Error) => {
      toast({
        title: "Task Creation Failed",
        description:
          error.message || "An error occurred while creating the task.",
        variant: "destructive",
      });
    },
  });

  // Form submission
  const onSubmit = (data: TaskFormData) => {
    createTaskMutation.mutate(data);
  };

  // Excel import placeholder
  const handleExcelImport = () => {
    toast({
      title: "Feature Under Development",
      description: "Excel import functionality will be available soon.",
    });
  };

  return (
    <>
      <Helmet>
        <title>Add New Task - Employee Management System</title>

        <meta
          name="description"
          content="Create a new task or import tasks from an Excel file."
        />
      </Helmet>

      <div className="min-h-screen bg-gray-50">
        <Header />

        <div className="flex">
          <Sidebar />

          <main className="flex-1 min-w-0 p-4 md:p-6">

            {/* Page Heading */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Add New Task
              </h2>

              <p className="text-gray-600">
                Create a new task or import tasks from Excel.
              </p>
            </div>

            {/* Toggle Between Excel and Manual Entry */}
            <div className="mb-6">
              <div className="flex flex-wrap gap-4">

                <Button
                  type="button"
                  variant={isFileUpload ? "default" : "outline"}
                  onClick={() => setIsFileUpload(true)}
                  className="flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Import from Excel
                </Button>

                <Button
                  type="button"
                  variant={!isFileUpload ? "default" : "outline"}
                  onClick={() => setIsFileUpload(false)}
                  className="flex items-center gap-2"
                >
                  Add Manually
                </Button>

              </div>
            </div>

            {isFileUpload ? (

              /* Excel Import Section */
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileSpreadsheet className="h-5 w-5 text-green-500" />
                    Import Tasks from Excel
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-6">

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Excel File
                    </label>

                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary transition-colors">

                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />

                      <p className="text-gray-600 mb-2">
                        Drag and drop your Excel file here or
                      </p>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleExcelImport}
                      >
                        Browse Files
                      </Button>

                      <p className="text-xs text-gray-500 mt-2">
                        Supported formats: .xlsx, .xls
                      </p>

                    </div>
                  </div>

                  {/* Import Settings */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Import Type
                      </label>

                      <Select defaultValue="new">
                        <SelectTrigger>
                          <SelectValue placeholder="Select import type" />
                        </SelectTrigger>

                        <SelectContent>
                          <SelectItem value="new">
                            Import New Tasks
                          </SelectItem>

                          <SelectItem value="update">
                            Update Existing Tasks
                          </SelectItem>

                          <SelectItem value="merge">
                            Merge with Existing Tasks
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date Format
                      </label>

                      <Select defaultValue="dd/mm/yyyy">
                        <SelectTrigger>
                          <SelectValue placeholder="Select date format" />
                        </SelectTrigger>

                        <SelectContent>
                          <SelectItem value="dd/mm/yyyy">
                            Day / Month / Year
                          </SelectItem>

                          <SelectItem value="mm/dd/yyyy">
                            Month / Day / Year
                          </SelectItem>

                          <SelectItem value="yyyy-mm-dd">
                            Year - Month - Day
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                  </div>

                  {/* Excel Format Information */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">

                    <h4 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
                      <Info className="h-4 w-4" />
                      Required Excel File Format
                    </h4>

                    <div className="text-sm text-blue-700 space-y-1">
                      <p>• Column 1: Task Title</p>
                      <p>• Column 2: Description</p>
                      <p>• Column 3: Priority (High, Medium, Low)</p>
                      <p>• Column 4: Assignee (Email Address)</p>
                      <p>• Column 5: Due Date</p>
                    </div>

                  </div>

                  {/* Excel Actions */}
                  <div className="flex flex-wrap items-center justify-end gap-4">

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setLocation("/tasks")}
                    >
                      Cancel
                    </Button>

                    <Button
                      type="button"
                      onClick={handleExcelImport}
                      className="bg-green-500 hover:bg-green-600 flex items-center gap-2"
                    >
                      <Upload className="h-4 w-4" />
                      Import Tasks
                    </Button>

                  </div>

                </CardContent>
              </Card>

            ) : (

              /* Manual Task Creation Form */
              <Card>
                <CardHeader>
                  <CardTitle>
                    Create New Task
                  </CardTitle>
                </CardHeader>

                <CardContent>

                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(onSubmit)}
                      className="space-y-6"
                    >

                      {/* Task Title */}
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Task Title
                            </FormLabel>

                            <FormControl>
                              <Input
                                placeholder="Enter task title"
                                {...field}
                              />
                            </FormControl>

                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Task Description */}
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Task Description
                            </FormLabel>

                            <FormControl>
                              <Textarea
                                placeholder="Enter task description"
                                className="min-h-[100px]"
                                {...field}
                              />
                            </FormControl>

                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Priority and Status */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        <FormField
                          control={form.control}
                          name="priority"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Priority
                              </FormLabel>

                              <Select
                                onValueChange={field.onChange}
                                value={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select priority" />
                                  </SelectTrigger>
                                </FormControl>

                                <SelectContent>
                                  <SelectItem value="high">
                                    High
                                  </SelectItem>

                                  <SelectItem value="medium">
                                    Medium
                                  </SelectItem>

                                  <SelectItem value="low">
                                    Low
                                  </SelectItem>
                                </SelectContent>
                              </Select>

                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Status
                              </FormLabel>

                              <Select
                                onValueChange={field.onChange}
                                value={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                  </SelectTrigger>
                                </FormControl>

                                <SelectContent>
                                  <SelectItem value="pending">
                                    Scheduled
                                  </SelectItem>

                                  <SelectItem value="in_progress">
                                    In Progress
                                  </SelectItem>

                                  <SelectItem value="completed">
                                    Completed
                                  </SelectItem>
                                </SelectContent>
                              </Select>

                              <FormMessage />
                            </FormItem>
                          )}
                        />

                      </div>

                      {/* Assign Employee */}
                      <FormField
                        control={form.control}
                        name="assigneeId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Assign Employee
                            </FormLabel>

                            <Select
                              value={field.value?.toString() ?? ""}
                              onValueChange={(value) =>
                                field.onChange(
                                  value ? Number(value) : undefined
                                )
                              }
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select an employee" />
                                </SelectTrigger>
                              </FormControl>

                              <SelectContent>
                                {employeeList.length > 0 ? (
                                  employeeList.map((user) => (
                                    <SelectItem
                                      key={user.id}
                                      value={String(user.id)}
                                    >
                                      {user.fullName} ({user.email})
                                    </SelectItem>
                                  ))
                                ) : (
                                  <SelectItem
                                    value="no-employees"
                                    disabled
                                  >
                                    No employees available
                                  </SelectItem>
                                )}
                              </SelectContent>
                            </Select>

                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Form Buttons */}
                      <div className="flex flex-wrap items-center justify-end gap-4">

                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setLocation("/tasks")}
                          disabled={createTaskMutation.isPending}
                        >
                          Cancel
                        </Button>

                        <Button
                          type="submit"
                          disabled={createTaskMutation.isPending}
                        >
                          {createTaskMutation.isPending
                            ? "Saving..."
                            : "Save Task"}
                        </Button>

                      </div>

                    </form>
                  </Form>

                </CardContent>
              </Card>

            )}

          </main>
        </div>
      </div>
    </>
  );
}
