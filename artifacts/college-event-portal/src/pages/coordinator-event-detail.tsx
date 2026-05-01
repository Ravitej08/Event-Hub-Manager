import { useParams } from "wouter";
import { 
  useGetEvent, 
  useListEventParticipants,
  getListEventParticipantsQueryKey,
  useListEventResults,
  useCreateEventResult,
  getListEventResultsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Calendar, MapPin, LayoutGrid, Loader2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const resultSchema = z.object({
  participantId: z.coerce.number().optional(),
  position: z.string().min(1, "Position is required"),
  score: z.coerce.number().optional(),
  prizeAmount: z.coerce.number().optional(),
});

export default function CoordinatorEventDetail() {
  const params = useParams();
  const eventId = Number(params.id);
  const queryClient = useQueryClient();

  const { data: event, isLoading: isLoadingEvent } = useGetEvent(eventId);
  const { data: participants, isLoading: isLoadingParticipants } = useListEventParticipants(eventId, {
    query: {
      queryKey: getListEventParticipantsQueryKey(eventId),
      refetchInterval: 15000,
    }
  });
  const { data: results, isLoading: isLoadingResults } = useListEventResults(eventId);
  const createResultMutation = useCreateEventResult();

  const form = useForm<z.infer<typeof resultSchema>>({
    resolver: zodResolver(resultSchema),
    defaultValues: {
      position: "",
    },
  });

  const onSubmitResult = (values: z.infer<typeof resultSchema>) => {
    createResultMutation.mutate({
      eventId,
      data: values
    }, {
      onSuccess: () => {
        toast.success("Result added successfully");
        queryClient.invalidateQueries({ queryKey: getListEventResultsQueryKey(eventId) });
        form.reset();
      },
      onError: () => {
        toast.error("Failed to add result");
      }
    });
  };

  if (isLoadingEvent || !event) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="bg-card/50 border border-border/50 rounded-lg p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="font-mono rounded-sm border-primary/50 text-primary">{event.status}</Badge>
            <Badge variant="secondary" className="font-mono rounded-sm text-xs">{event.categoryName}</Badge>
            {event.isCompetition && <Badge variant="default" className="font-mono rounded-sm text-xs bg-primary text-primary-foreground">Competition</Badge>}
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{event.name}</h1>
          <p className="text-muted-foreground mt-1 font-mono text-sm">{event.festName}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm text-muted-foreground font-mono">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            {new Date(event.eventDate).toLocaleDateString()}
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            {event.venue || 'TBA'}
          </div>
          <div className="flex items-center gap-2 col-span-2">
            <LayoutGrid className="w-4 h-4 text-primary" />
            {event.schoolName}
          </div>
        </div>
      </div>

      <Tabs defaultValue="participants" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-8 bg-muted/50 p-1">
          <TabsTrigger value="participants" data-testid="tab-participants" className="font-mono text-xs uppercase data-[state=active]:bg-card">
            Participants ({participants?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="results" data-testid="tab-results" className="font-mono text-xs uppercase data-[state=active]:bg-card">
            Results
          </TabsTrigger>
        </TabsList>

        <TabsContent value="participants" className="space-y-4">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Registered Participants</CardTitle>
              <CardDescription className="font-mono text-xs uppercase">Auto-updates every 15s</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingParticipants ? (
                <div className="space-y-2">
                  {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50 hover:bg-transparent">
                      <TableHead className="font-mono text-xs uppercase">Name</TableHead>
                      <TableHead className="font-mono text-xs uppercase">Roll No</TableHead>
                      <TableHead className="font-mono text-xs uppercase">Type</TableHead>
                      <TableHead className="font-mono text-xs uppercase">School</TableHead>
                      <TableHead className="text-right font-mono text-xs uppercase">Reg. Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {participants?.map((p) => (
                      <TableRow key={p.id} className="border-border/50">
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell className="font-mono text-muted-foreground">{p.rollNumber || '-'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono text-[10px] rounded-sm">
                            {p.participantType}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">{p.schoolName || '-'}</TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground">
                          {p.registeredAt ? new Date(p.registeredAt).toLocaleString() : '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                    {(!participants || participants.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground h-32 font-mono text-sm">
                          No participants registered yet
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <Card className="bg-card/50 border-border/50 h-full">
                <CardHeader>
                  <CardTitle className="text-lg">Event Results</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingResults ? (
                    <Skeleton className="h-32 w-full" />
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow className="border-border/50 hover:bg-transparent">
                          <TableHead className="w-20 text-center font-mono text-xs uppercase">Pos</TableHead>
                          <TableHead className="font-mono text-xs uppercase">Participant</TableHead>
                          <TableHead className="text-right font-mono text-xs uppercase">Score</TableHead>
                          <TableHead className="text-right font-mono text-xs uppercase">Prize</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {results?.map((r) => (
                          <TableRow key={r.id} className="border-border/50">
                            <TableCell className="text-center">
                              <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-mono text-xs font-bold ${r.position === '1' ? 'bg-primary/20 text-primary' : r.position === '2' ? 'bg-muted text-foreground' : 'bg-accent/10 text-accent-foreground'}`}>
                                {r.position}
                              </span>
                            </TableCell>
                            <TableCell className="font-medium">{r.participantName || r.teamName}</TableCell>
                            <TableCell className="text-right font-mono text-primary">{r.score || '-'}</TableCell>
                            <TableCell className="text-right font-mono text-muted-foreground">{r.prizeAmount ? `$${r.prizeAmount}` : '-'}</TableCell>
                          </TableRow>
                        ))}
                        {(!results || results.length === 0) && (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center text-muted-foreground h-32 font-mono text-sm border-dashed border-border/50">
                              No results declared yet
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="md:col-span-1">
              <Card className="bg-card/50 border-primary/20 sticky top-24">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-primary" />
                    Declare Result
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmitResult)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="participantId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">Participant</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                              <FormControl>
                                <SelectTrigger className="bg-background/50 text-sm" data-testid="select-result-participant">
                                  <SelectValue placeholder="Select participant" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {participants?.map((p) => (
                                  <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="position"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">Position</FormLabel>
                              <FormControl>
                                <Input placeholder="1, 2, 3..." {...field} className="bg-background/50 font-mono text-sm" data-testid="input-result-position" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="score"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">Score</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} value={field.value || ''} className="bg-background/50 font-mono text-sm" data-testid="input-result-score" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={form.control}
                        name="prizeAmount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-mono text-[10px] uppercase text-muted-foreground">Prize Amount</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} value={field.value || ''} className="bg-background/50 font-mono text-sm" data-testid="input-result-prize" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full font-mono uppercase tracking-wider text-xs"
                        disabled={createResultMutation.isPending || !participants?.length}
                        data-testid="button-submit-result"
                      >
                        {createResultMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin mr-2" /> : null}
                        Add Result
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
