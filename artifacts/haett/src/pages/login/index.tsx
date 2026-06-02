import { useState } from "react";
import { useLocation } from "wouter";
import { useLogin, useRegister } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const [isRegister, setIsRegister] = useState(false);
  const loginMutation = useLogin();
  const registerMutation = useRegister();

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onLogin = (values: z.infer<typeof loginSchema>) => {
    loginMutation.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          localStorage.setItem("haett_token", data.token);
          setLocation("/partner");
        },
        onError: (err) => {
          toast.error(err.message || "Failed to login. Please check your credentials.");
        },
      }
    );
  };

  const onRegister = (values: z.infer<typeof registerSchema>) => {
    registerMutation.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          localStorage.setItem("haett_token", data.token);
          setLocation("/partner");
        },
        onError: (err) => {
          toast.error(err.message || "Failed to register.");
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="haett-card w-full max-w-md p-8 animate-fade-up">
        <h1 className="font-display text-2xl font-bold mb-6 text-foreground">
          {isRegister ? "Create an account" : "Welcome back"}
        </h1>
        {isRegister ? (
          <Form {...registerForm}>
            <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
              <FormField
                control={registerForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[var(--color-text-secondary)]">Name</FormLabel>
                    <FormControl>
                      <Input className="haett-input" placeholder="Your name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[var(--color-text-secondary)]">Email</FormLabel>
                    <FormControl>
                      <Input className="haett-input" placeholder="you@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[var(--color-text-secondary)]">Password</FormLabel>
                    <FormControl>
                      <Input type="password" className="haett-input" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full haett-btn-primary mt-2"
                disabled={registerMutation.isPending}
              >
                {registerMutation.isPending ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
                {registerMutation.isPending ? "Creating account..." : "Create Account"}
              </Button>
            </form>
          </Form>
        ) : (
          <Form {...loginForm}>
            <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
              <FormField
                control={loginForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[var(--color-text-secondary)]">Email</FormLabel>
                    <FormControl>
                      <Input className="haett-input" placeholder="you@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={loginForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[var(--color-text-secondary)]">Password</FormLabel>
                    <FormControl>
                      <Input type="password" className="haett-input" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full haett-btn-primary mt-2" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
                {loginMutation.isPending ? "Logging in..." : "Login"}
              </Button>
            </form>
          </Form>
        )}
        <div className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
          {isRegister ? "Already have an account? " : "Don't have an account? "}
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-[var(--color-brand-primary)] hover:text-[var(--color-brand-secondary)] font-medium transition-colors"
          >
            {isRegister ? "Log in" : "Register"}
          </button>
        </div>
      </div>
    </div>
  );
}
