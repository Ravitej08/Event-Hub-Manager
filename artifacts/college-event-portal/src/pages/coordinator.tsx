import { useListEvents, getListEventsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useLocation } from "wouter";
import { Copy, Plus, MapPin, Calendar, LayoutGrid } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function CoordinatorDashboard() {
  const [, setLocation] = useLocation();
  const { data: events, isLoading } = useListEvents();
  const queryClient = useQueryClient();

  const handleCopyLink = (token: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/register/${token}`;
    navigator.clipboard.writeText(url);
    toast.success("Registration link copied to clipboard");
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-8 max-w-7xl mx-auto">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array(6).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  const completedEvents = events?.filter(e => e.status === "Completed") || [];
  const upcomingEvents = events?.filter(e => e.status !== "Completed") || [];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Event Management</h1>
          <p className="text-muted-foreground mt-2 font-mono text-sm uppercase">Coordinator Panel</p>
        </div>
        <Button onClick={() => setLocation("/coordinator/events/new")} data-testid="button-create-event" className="font-mono uppercase tracking-wider">
          <Plus className="w-4 h-4 mr-2" />
          Create Event
        </Button>
      </div>

      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary inline-block"></span>
            Upcoming & Active Events
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map(event => (
              <Card key={event.id} className="bg-card/50 border-border/50 hover:border-primary/50 transition-colors flex flex-col">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className="font-mono rounded-sm border-primary/50 text-primary">{event.status}</Badge>
                    <Badge variant="secondary" className="font-mono rounded-sm text-xs">{event.categoryName}</Badge>
                  </div>
                  <CardTitle className="text-xl">{event.name}</CardTitle>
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
                    <div className="flex items-center gap-2">
                      <LayoutGrid className="w-4 h-4" />
                      {event.schoolName}
                    </div>
                  </div>
                  <div className="flex gap-2 pt-4 border-t border-border/50">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1 font-mono text-xs uppercase"
                      onClick={(e) => handleCopyLink(event.registrationToken || '', e)}
                      data-testid={`button-copy-link-${event.id}`}
                      disabled={!event.registrationToken}
                    >
                      <Copy className="w-3 h-3 mr-2" />
                      Link
                    </Button>
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      className="flex-1 font-mono text-xs uppercase opacity-50 cursor-not-allowed"
                      data-testid={`button-results-${event.id}`}
                      disabled
                    >
                      Results
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {upcomingEvents.length === 0 && (
              <div className="col-span-full text-center py-12 text-muted-foreground font-mono text-sm border border-dashed border-border/50 rounded-lg bg-card/10">
                No active events found. Create one to get started.
              </div>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold tracking-tight mb-4 mt-12 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-muted-foreground inline-block"></span>
            Completed Events
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {completedEvents.map(event => (
              <Card key={event.id} className="bg-muted/10 border-border/30 flex flex-col opacity-80 hover:opacity-100 transition-opacity">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className="font-mono rounded-sm border-muted-foreground/30 text-muted-foreground">{event.status}</Badge>
                    <Badge variant="secondary" className="font-mono rounded-sm text-xs bg-muted/50">{event.categoryName}</Badge>
                  </div>
                  <CardTitle className="text-lg text-foreground/80">{event.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 flex-1 flex flex-col">
                  <div className="space-y-2 text-sm text-muted-foreground font-mono flex-1">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {new Date(event.eventDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex gap-2 pt-4 border-t border-border/30">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1 font-mono text-xs uppercase"
                      onClick={() => setLocation(`/coordinator/events/${event.id}`)}
                      data-testid={`button-view-results-${event.id}`}
                    >
                      View Results
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {completedEvents.length === 0 && (
              <div className="col-span-full text-center py-8 text-muted-foreground font-mono text-sm">
                No completed events yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
