
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Helmet } from "react-helmet";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

import { ListTodo } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [, setLocation] = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { toast } = useToast();

  // Check if user is already logged in
  useEffect(() => {
    const user = localStorage.getItem("user");

    if (user) {
      setLocation("/dashboard");
    }
  }, [setLocation]);

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      if (response.ok) {
        const data = await response.json();

        localStorage.setItem("user", JSON.stringify(data.user));

        toast({
          title: "Login Successful",
          description: `Welcome, ${data.user.fullName}!`,
        });

        setLocation("/dashboard");
      } else {
        toast({
          title: "Login Failed",
          description: "Incorrect username or password.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Connection Error",
        description: "An error occurred while trying to log in. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Login - Employee Management System</title>

        <meta
          name="description"
          content="Login to the Employee Management System."
        />
      </Helmet>

      <div className="min-h-screen gradient-bg flex items-center justify-center p-4">

        <Card className="w-full max-w-md shadow-2xl">
          <CardContent className="p-8">

            {/* Login Header */}
            <div className="text-center mb-8">

              <div className="mb-4 flex justify-center">
                <ListTodo className="h-12 w-12 text-primary" />
              </div>

              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                Employee Management System
              </h1>

              <p className="text-gray-600 text-sm">
                Welcome back! Please log in to continue.
              </p>

            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-6">

              {/* Username */}
              <div>
                <Label
                  htmlFor="username"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Username
                </Label>

                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full"
                  required
                />
              </div>

              {/* Password */}
              <div>
                <Label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Password
                </Label>

                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full"
                  required
                />
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90"
                disabled={isLoading}
              >
                {isLoading ? "Logging in..." : "Login"}
              </Button>

            </form>

            {/* Demo Accounts */}
            <div className="mt-8 pt-6 border-t border-gray-200">

              <p className="text-center text-sm text-gray-600 mb-4">
                Demo Accounts
              </p>

              <div className="space-y-2 text-xs text-gray-500">

                <div>
                  Administrator: admin / admin123
                </div>

                <div>
                  Manager: manager1 / mgr123
                </div>

                <div>
                  Employee: employee1 / emp123
                </div>

              </div>

            </div>

          </CardContent>
        </Card>

      </div>
    </>
  );
}
