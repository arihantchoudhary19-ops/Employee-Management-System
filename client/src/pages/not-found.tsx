import { Helmet } from "react-helmet";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Home } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <>
      <Helmet>
        <title>Page Not Found - Task Management System 2025</title>
        <meta name="description" content="The requested page was not found" />
      </Helmet>

      <div className="min-h-screen w-full flex items-center justify-center gradient-bg">
        <Card className="w-full max-w-md mx-4 shadow-2xl">
          <CardContent className="pt-8 pb-8 text-center">
            <div className="mb-6">
              <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2">404</h1>
              <h2 className="text-xl font-semibold text-gray-800">Page Not Found</h2>
            </div>

            <p className="text-gray-600 mb-6">
              Sorry, the page you are looking for does not exist or has been moved to another location.
            </p>

            <Button 
              onClick={() => setLocation("/dashboard")}
              className="bg-primary hover:bg-primary/90 flex items-center gap-2 mx-auto"
            >
              <Home className="h-4 w-4" />
              Return to Home Page
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}