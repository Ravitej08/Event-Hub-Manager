import { useState } from "react";
import { useLocation } from "wouter";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useCreateEvent, 
  useListSchools, 
  useListCategories,
  getListEventsQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Copy, CheckCircle2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const competitionSchema = z.object({
  name: z.string().min(1, "Name is required"),
  participationMode: z.enum(["Solo", "Group"]),
  maxTeamSize: z.coerce.number().min(1).optional(),
  prize1st: z.coerce.number().optional(),
  prize2nd: z.coerce.number().optional(),
  prize3rd: z.coerce.number().optional(),
});

const eventSchema = z.object({
  name: z.string().min(1, "Name is required"),
  festName: z.string().optional(),
  schoolId: z.coerce.number().optional(),
  categoryId: z.coerce.number().min(1, "Category is required"),
  eventDate: z.string().min(1, "Date is required"),
  venue: z.string().optional(),
  description: z.string().optional(),
  isCompetition: z.boolean().default(false),
  competitions: z.array(competitionSchema).optional(),
});

export default function CreateEventPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: schools } = useListSchools();
  const { data: categories } = useListCategories();
  const createEventMutation = useCreateEvent();
  const [successToken, setSuccessToken] = useState<string | null>(null);

  const form = useForm<z.infer<typeof eventSchema>>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      name: "",
      festName: "",
      eventDate: new Date().toISOString().split('T')[0],
      venue: "",
      description: "",
      isCompetition: false,
      competitions: [],
    },
  });

  const isCompetition = form.watch("isCompetition");

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "competitions",
  });

  const onSubmit = (values: z.infer<typeof eventSchema>) => {
    createEventMutation.mutate({
      data: values
    }, {
      onSuccess: (data) => {
        toast.success("Event created successfully");
        queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() });
        setSuccessToken(data.registrationToken || null);
      },
      onError: () => {
        toast.error("Failed to create event");
      }
    });
  };

  const handleCopyLink = () => {
    if (successToken) {
      const url = `${window.location.origin}/register/${successToken}`;
      navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    }
  };

  if (successToken) {
    return (
      <div className="p-8 max-w-2xl mx-auto flex items-center justify-center min-h-[60vh]">
        <Card className="w-full bg-card/50 border-primary/20 shadow-lg shadow-primary/5">
          <CardHeader className="text-center pb-8 pt-12">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Event Created Successfully</CardTitle>
            <CardDescription className="font-mono mt-2">The event is now live and ready for registrations.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert className="bg-primary/5 border-primary/20">
              <AlertTitle className="font-mono uppercase text-xs tracking-wider text-primary">Registration Link</AlertTitle>
              <AlertDescription className="mt-2 flex items-center gap-2">
                <Input 
                  readOnly 
                  value={`${window.location.origin}/register/${successToken}`} 
                  className="font-mono text-xs bg-background/50"
                />
                <Button size="icon" onClick={handleCopyLink} data-testid="button-copy-success">
                  <Copy className="w-4 h-4" />
                </Button>
              </AlertDescription>
            </Alert>
          </CardContent>
          <CardFooter className="flex justify-center pb-12">
            <Button onClick={() => setLocation("/coordinator")} className="font-mono uppercase" variant="outline">
              Back to Dashboard
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Create Event</h1>
        <p className="text-muted-foreground mt-2 font-mono text-sm uppercase">Define event details and structure</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">General Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs uppercase">Event Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. CodeSprint 2025" {...field} className="bg-background/50" data-testid="input-event-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="festName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs uppercase">Fest Name (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. TechFest" {...field} className="bg-background/50" data-testid="input-fest-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="schoolId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs uppercase">School/Department</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50" data-testid="select-school">
                            <SelectValue placeholder="Select a school" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {schools?.map((school) => (
                            <SelectItem key={school.id} value={school.id.toString()}>{school.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs uppercase">Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50" data-testid="select-category">
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories?.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="eventDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs uppercase">Event Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} className="bg-background/50 font-mono" data-testid="input-event-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="venue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs uppercase">Venue</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Main Auditorium" {...field} className="bg-background/50" data-testid="input-venue" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-xs uppercase">Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Details about the event..." {...field} className="bg-background/50 min-h-[100px]" data-testid="input-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="isCompetition"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-border/50 p-4 bg-background/20">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-is-competition"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="font-mono text-xs uppercase">
                        This is a competitive event
                      </FormLabel>
                      <FormDescription className="text-xs">
                        Enable this to add specific competitions, scoring, and prizes.
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {isCompetition && (
            <Card className="bg-card/50 border-primary/20 border">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-lg text-primary">Competitions</CardTitle>
                  <CardDescription className="font-mono text-xs uppercase mt-1">Define the sub-events or categories</CardDescription>
                </div>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  className="font-mono uppercase text-xs"
                  onClick={() => append({ name: "", participationMode: "Solo" })}
                  data-testid="button-add-competition"
                >
                  <Plus className="w-3 h-3 mr-2" />
                  Add Competition
                </Button>
              </CardHeader>
              <CardContent className="space-y-6 pt-4">
                {fields.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground font-mono text-sm border border-dashed border-border/50 rounded-lg">
                    No competitions added yet. Click "Add Competition" to start.
                  </div>
                )}
                {fields.map((field, index) => (
                  <div key={field.id} className="relative p-6 border border-border/50 rounded-lg bg-background/30 space-y-6">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => remove(index)}
                      data-testid={`button-remove-comp-${index}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name={`competitions.${index}.name`}
                        render={({ field }) => (
                          <FormItem className="col-span-full md:col-span-2">
                            <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">Competition Name</FormLabel>
                            <FormControl>
                              <Input {...field} className="bg-background/50 h-9 text-sm" placeholder="e.g. Senior Hackathon" data-testid={`input-comp-name-${index}`} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`competitions.${index}.participationMode`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">Mode</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-background/50 h-9 text-sm" data-testid={`select-comp-mode-${index}`}>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Solo">Solo</SelectItem>
                                <SelectItem value="Group">Group</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`competitions.${index}.maxTeamSize`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">Max Team Size</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} value={field.value || ''} className="bg-background/50 h-9 text-sm" placeholder="1" data-testid={`input-comp-team-${index}`} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`competitions.${index}.prize1st`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-mono text-[10px] uppercase text-primary/80">1st Prize ($)</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} value={field.value || ''} className="bg-background/50 h-9 text-sm border-primary/20 focus-visible:ring-primary/30" placeholder="0" data-testid={`input-comp-prize1-${index}`} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`competitions.${index}.prize2nd`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">2nd Prize ($)</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} value={field.value || ''} className="bg-background/50 h-9 text-sm" placeholder="0" data-testid={`input-comp-prize2-${index}`} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end gap-4">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => setLocation("/coordinator")}
              className="font-mono uppercase text-xs"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createEventMutation.isPending}
              className="font-mono uppercase tracking-wider"
              data-testid="button-submit-event"
            >
              {createEventMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Create Event Profile
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
