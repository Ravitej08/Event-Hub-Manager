import { useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useGetEventByToken,
  useRegisterForEvent,
  RegisterParticipantRequestParticipantType 
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, MapPin, Loader2, CheckCircle2 } from "lucide-react";
import { useState } from "react";

const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  rollNumber: z.string().optional(),
  participantType: z.enum(["internal", "external"] as const),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
});

export default function RegisterPage() {
  const params = useParams();
  const token = params.token || "";
  const [isSuccess, setIsSuccess] = useState(false);
  
  const { data: event, isLoading: isLoadingEvent, error } = useGetEventByToken(token);
  const registerMutation = useRegisterForEvent();

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      rollNumber: "",
      participantType: "internal",
      email: "",
      phone: "",
    },
  });

  const onSubmit = (values: z.infer<typeof registerSchema>) => {
    registerMutation.mutate({
      data: {
        ...values,
        participantType: values.participantType as RegisterParticipantRequestParticipantType,
        schoolId: event?.schoolId // Attach to event's school by default for simple registration
      },
      token
    } as any, { // Type override needed for token path param
      onSuccess: () => {
        setIsSuccess(true);
      }
    });
  };

  if (isLoadingEvent) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background p-4">
        <Skeleton className="w-full max-w-lg h-[500px] rounded-lg" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md bg-card/50 border-destructive/20 text-center py-12">
          <CardTitle className="text-destructive">Invalid or Expired Link</CardTitle>
          <CardDescription className="mt-2 font-mono">This registration link is no longer active.</CardDescription>
        </Card>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md bg-card/50 border-primary/20 shadow-xl shadow-primary/5 text-center py-12 px-6">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl mb-2">Registration Confirmed</CardTitle>
          <CardDescription className="font-mono text-sm leading-relaxed">
            You have successfully registered for <span className="text-foreground font-bold">{event.name}</span>. 
            Details have been recorded in the system.
          </CardDescription>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-background p-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background pointer-events-none" />
      
      <Card className="w-full max-w-lg relative z-10 border-border/50 shadow-2xl bg-card/80 backdrop-blur-md">
        <div className="bg-muted/30 p-6 border-b border-border/50">
          <div className="inline-block px-2 py-1 bg-primary/10 text-primary font-mono text-[10px] uppercase tracking-widest rounded-sm mb-4 border border-primary/20">
            Official Registration
          </div>
          <h1 className="text-2xl font-bold tracking-tight mb-1">{event.name}</h1>
          <p className="text-muted-foreground font-mono text-xs">{event.festName}</p>
          
          <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-border/50 text-sm font-mono text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              {new Date(event.eventDate).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              {event.venue || 'TBA'}
            </div>
          </div>
        </div>
        
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} className="bg-background/50 h-10" data-testid="input-reg-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="participantType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50 h-10" data-testid="select-reg-type">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="internal">Internal (Student)</SelectItem>
                          <SelectItem value="external">External</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="rollNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">Roll Number (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} className="bg-background/50 h-10 font-mono" data-testid="input-reg-roll" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="john@example.com" {...field} className="bg-background/50 h-10" data-testid="input-reg-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">Phone (Optional)</FormLabel>
                    <FormControl>
                      <Input type="tel" {...field} className="bg-background/50 h-10 font-mono" data-testid="input-reg-phone" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full font-mono uppercase tracking-wider h-12 mt-4"
                disabled={registerMutation.isPending}
                data-testid="button-submit-registration"
              >
                {registerMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Complete Registration
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
