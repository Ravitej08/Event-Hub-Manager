import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useLogin, 
  LoginRequestRole 
} from "@workspace/api-client-react";
import { useAuthStore } from "../hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2 } from "lucide-react";

const loginSchema = z.object({
  id: z.string().min(1, "ID is required"),
  password: z.string().min(1, "Password is required"),
});

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { setAuth } = useAuthStore();
  const [role, setRole] = useState<LoginRequestRole>("admin");
  const loginMutation = useLogin();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      id: "",
      password: "",
    },
  });

  const onSubmit = (values: z.infer<typeof loginSchema>) => {
    loginMutation.mutate({
      data: {
        role,
        id: values.id,
        password: values.password,
      }
    }, {
      onSuccess: (data) => {
        if (data.success && data.user) {
          setAuth(data.user, role);
          if (role === "admin") setLocation("/admin");
          else if (role === "coordinator") setLocation("/coordinator");
          else setLocation("/student");
          toast.success("Login successful");
        } else {
          toast.error("Invalid credentials");
        }
      },
      onError: () => {
        toast.error("Login failed. Please check your credentials.");
      }
    });
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
      
      <Card className="w-full max-w-md relative z-10 border-border/50 shadow-2xl shadow-primary/5 bg-card/50 backdrop-blur-xl">
        <CardHeader className="space-y-3 pb-8 pt-8">
          <div className="w-12 h-12 bg-primary/10 rounded-sm flex items-center justify-center mb-2 mx-auto border border-primary/20">
            <span className="font-mono font-bold text-primary text-xl">CU</span>
          </div>
          <CardTitle className="text-2xl text-center font-bold tracking-tight">Chanakya University</CardTitle>
          <CardDescription className="text-center text-muted-foreground uppercase tracking-widest text-xs font-mono">
            College Event Portal
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs 
            defaultValue="admin" 
            className="w-full" 
            onValueChange={(v) => setRole(v as LoginRequestRole)}
          >
            <TabsList className="grid w-full grid-cols-3 mb-8 bg-muted/50 p-1">
              <TabsTrigger value="admin" data-testid="tab-admin" className="font-mono text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Admin</TabsTrigger>
              <TabsTrigger value="coordinator" data-testid="tab-coordinator" className="font-mono text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Coord</TabsTrigger>
              <TabsTrigger value="student" data-testid="tab-student" className="font-mono text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Student</TabsTrigger>
            </TabsList>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-mono uppercase text-muted-foreground">User ID</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your ID" {...field} className="font-mono bg-background/50" data-testid="input-id" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-mono uppercase text-muted-foreground">Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} className="font-mono bg-background/50" data-testid="input-password" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full font-mono uppercase tracking-widest h-12" 
                  disabled={loginMutation.isPending}
                  data-testid="button-login"
                >
                  {loginMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Authenticate
                </Button>
              </form>
            </Form>
          </Tabs>
        </CardContent>
      </Card>
      
      <div className="absolute bottom-4 left-0 right-0 text-center text-xs text-muted-foreground/50 font-mono">
        &copy; {new Date().getFullYear()} Chanakya University. All rights reserved.
      </div>
    </div>
  );
}
