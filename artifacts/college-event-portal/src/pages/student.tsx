import { useState } from "react";
import { useListEvents, useListEventResults, getListEventResultsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Calendar, MapPin, Trophy } from "lucide-react";

export default function StudentDashboard() {
  const { data: events, isLoading } = useListEvents({ status: "Completed" } as any); // Using type assertion due to missing exact enum param type match
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);

  const completedEvents = events?.filter(e => e.status === "Completed") || [];

  if (isLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <Skeleton className="h-12 w-64" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array(6).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Event Archives</h1>
        <p className="text-muted-foreground mt-2 font-mono text-sm uppercase">Student Portal &bull; Past Events</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {completedEvents.map(event => (
          <Card key={event.id} className="bg-card/50 border-border/50 hover:border-primary/30 transition-colors flex flex-col group">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start mb-3">
                <Badge variant="secondary" className="font-mono rounded-sm text-[10px] uppercase tracking-wider">{event.categoryName}</Badge>
                {event.isCompetition && <Trophy className="w-4 h-4 text-primary opacity-50 group-hover:opacity-100 transition-opacity" />}
              </div>
              <CardTitle className="text-xl leading-tight">{event.name}</CardTitle>
              <CardDescription className="text-xs font-mono">{event.festName}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 flex-1 flex flex-col">
              <div className="space-y-2 text-sm text-muted-foreground font-mono flex-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {new Date(event.eventDate).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {event.venue || 'TBA'}
                </div>
              </div>
              <div className="pt-4 border-t border-border/30">
                <Button 
                  variant="outline" 
                  className="w-full font-mono text-xs uppercase hover:bg-primary hover:text-primary-foreground transition-colors"
                  onClick={() => setSelectedEventId(event.id)}
                  data-testid={`button-view-results-${event.id}`}
                >
                  View Results
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {completedEvents.length === 0 && (
          <div className="col-span-full text-center py-16 text-muted-foreground font-mono text-sm border border-dashed border-border/50 rounded-lg">
            No completed events available in the archives.
          </div>
        )}
      </div>

      <ResultModal 
        eventId={selectedEventId} 
        open={selectedEventId !== null} 
        onOpenChange={(open) => !open && setSelectedEventId(null)} 
      />
    </div>
  );
}

function ResultModal({ eventId, open, onOpenChange }: { eventId: number | null, open: boolean, onOpenChange: (open: boolean) => void }) {
  const { data: results, isLoading } = useListEventResults(eventId || 0, {
    query: {
      enabled: !!eventId,
      queryKey: getListEventResultsQueryKey(eventId || 0),
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-card border-border/50">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Trophy className="w-5 h-5 text-primary" />
            Official Results
          </DialogTitle>
          <DialogDescription className="font-mono text-xs uppercase tracking-wider">
            Verified by Administration
          </DialogDescription>
        </DialogHeader>
        
        <div className="mt-4">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="w-16 text-center font-mono text-xs uppercase text-muted-foreground">Pos</TableHead>
                  <TableHead className="font-mono text-xs uppercase text-muted-foreground">Name</TableHead>
                  <TableHead className="text-right font-mono text-xs uppercase text-muted-foreground">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results?.map((r) => (
                  <TableRow key={r.id} className="border-border/50 bg-background/30">
                    <TableCell className="text-center font-mono font-bold">
                      <span className={r.position === '1' ? 'text-primary' : r.position === '2' ? 'text-muted-foreground' : 'text-accent'}>
                        {r.position}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium">{r.participantName || r.teamName}</TableCell>
                    <TableCell className="text-right font-mono text-primary">{r.score || '-'}</TableCell>
                  </TableRow>
                ))}
                {(!results || results.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground h-24 font-mono text-sm">
                      Results not yet published
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
