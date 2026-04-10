import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  Database, 
  Search, 
  Plus, 
  Trash2, 
  Edit2, 
  AlertTriangle,
  BrainCircuit
} from "lucide-react";
import { 
  useListMemories, 
  getListMemoriesQueryKey,
  useCreateMemory,
  useUpdateMemory,
  useDeleteMemory,
  useClearAllMemories,
  Memory
} from "@workspace/api-client-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const memorySchema = z.object({
  content: z.string().min(1, "Content is required"),
  category: z.string().min(1, "Category is required"),
  importance: z.enum(["low", "medium", "high"]),
});

export function Memories() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Debounce search
  import("react").then(React => {
    React.useEffect(() => {
      const timer = setTimeout(() => setDebouncedSearch(search), 500);
      return () => clearTimeout(timer);
    }, [search]);
  });

  const { data: memories, isLoading } = useListMemories(
    { search: debouncedSearch || undefined },
    { query: { queryKey: getListMemoriesQueryKey({ search: debouncedSearch || undefined }) } }
  );

  const createMemory = useCreateMemory({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMemoriesQueryKey({}) });
        toast({ title: "Memory created", description: "Successfully injected into neural core." });
        setIsCreateOpen(false);
        createForm.reset();
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to create memory.", variant: "destructive" });
      }
    }
  });

  const updateMemory = useUpdateMemory({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMemoriesQueryKey({}) });
        toast({ title: "Memory updated", description: "Neural pathways recalibrated." });
        setEditingMemory(null);
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to update memory.", variant: "destructive" });
      }
    }
  });

  const deleteMemory = useDeleteMemory({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMemoriesQueryKey({}) });
        toast({ title: "Memory deleted", description: "Information purged from system." });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to delete memory.", variant: "destructive" });
      }
    }
  });

  const clearAllMemories = useClearAllMemories({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMemoriesQueryKey({}) });
        toast({ title: "Core Wiped", description: "All memories have been permanently deleted." });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to wipe memories.", variant: "destructive" });
      }
    }
  });

  const createForm = useForm<z.infer<typeof memorySchema>>({
    resolver: zodResolver(memorySchema),
    defaultValues: {
      content: "",
      category: "general",
      importance: "medium",
    },
  });

  const editForm = useForm<z.infer<typeof memorySchema>>({
    resolver: zodResolver(memorySchema),
    defaultValues: {
      content: "",
      category: "general",
      importance: "medium",
    },
  });

  // Effect to update edit form when editingMemory changes
  import("react").then(React => {
    React.useEffect(() => {
      if (editingMemory) {
        editForm.reset({
          content: editingMemory.content,
          category: editingMemory.category,
          importance: editingMemory.importance as "low" | "medium" | "high",
        });
      }
    }, [editingMemory, editForm]);
  });

  const onSubmitCreate = (values: z.infer<typeof memorySchema>) => {
    createMemory.mutate({ data: values });
  };

  const onSubmitEdit = (values: z.infer<typeof memorySchema>) => {
    if (editingMemory) {
      updateMemory.mutate({ id: editingMemory.id, data: values });
    }
  };

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case "high": return "bg-destructive/20 text-destructive border-destructive/30";
      case "medium": return "bg-primary/20 text-primary border-primary/30";
      case "low": return "bg-muted text-muted-foreground border-border";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <div className="flex-1 p-6 lg:p-8 overflow-auto space-y-8 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <BrainCircuit className="h-8 w-8 text-secondary" />
            Neural Core
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage long-term semantic memory storage
          </p>
        </div>
        <div className="flex items-center gap-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10">
                <AlertTriangle className="mr-2 h-4 w-4" />
                Wipe Core
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-destructive/50 bg-background">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-destructive font-mono uppercase tracking-wider">Critical Warning</AlertDialogTitle>
                <AlertDialogDescription>
                  This action will permanently delete all stored memories. The system will lose all context of past interactions. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={() => clearAllMemories.mutate()}
                  className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                >
                  Confirm Wipe
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-secondary/20 text-secondary hover:bg-secondary/30 border border-secondary/30 glow-accent">
                <Plus className="mr-2 h-4 w-4" />
                Inject Memory
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] border-border bg-card">
              <DialogHeader>
                <DialogTitle className="font-mono text-secondary uppercase tracking-wider">New Memory Vector</DialogTitle>
                <DialogDescription>
                  Store information for the AI to recall in future interactions.
                </DialogDescription>
              </DialogHeader>
              <Form {...createForm}>
                <form onSubmit={createForm.handleSubmit(onSubmitCreate)} className="space-y-4 pt-4">
                  <FormField
                    control={createForm.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Content</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="User prefers concise answers..." 
                            className="bg-background/50 border-border focus-visible:ring-secondary min-h-[100px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={createForm.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <FormControl>
                            <Input placeholder="preferences" className="bg-background/50 border-border focus-visible:ring-secondary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="importance"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Importance</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-background/50 border-border focus:ring-secondary">
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="border-border">
                              <SelectItem value="low">Low</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <DialogFooter className="pt-4">
                    <Button type="submit" disabled={createMemory.isPending} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                      {createMemory.isPending ? "Injecting..." : "Inject Memory"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 shrink-0">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search core memory..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-card/50 border-border/50 focus-visible:ring-secondary"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-auto min-h-0 pb-4">
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Card key={i} className="bg-card/50 border-border/50">
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-1/3 bg-muted/50" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-12 w-full bg-muted/50" />
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-4 w-1/4 bg-muted/50" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : memories?.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border/50 rounded-xl bg-card/10">
            <Database className="h-12 w-12 mb-4 opacity-50" />
            <h3 className="text-lg font-mono tracking-wider text-foreground">Core Empty</h3>
            <p className="text-sm">No memory vectors found matching parameters.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 auto-rows-max">
            {memories?.map(memory => (
              <Card key={memory.id} className="bg-card/50 backdrop-blur border-border/50 hover:border-secondary/30 transition-colors group flex flex-col h-full">
                <CardHeader className="pb-2 flex flex-row items-start justify-between space-y-0">
                  <Badge variant="outline" className={`font-mono text-[10px] uppercase ${getImportanceColor(memory.importance)}`}>
                    {memory.importance}
                  </Badge>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Dialog open={editingMemory?.id === memory.id} onOpenChange={(open) => !open && setEditingMemory(null)}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingMemory(memory)}>
                          <Edit2 className="h-3 w-3" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px] border-border bg-card">
                        <DialogHeader>
                          <DialogTitle className="font-mono text-secondary uppercase tracking-wider">Recalibrate Vector</DialogTitle>
                        </DialogHeader>
                        <Form {...editForm}>
                          <form onSubmit={editForm.handleSubmit(onSubmitEdit)} className="space-y-4 pt-4">
                            <FormField
                              control={editForm.control}
                              name="content"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Content</FormLabel>
                                  <FormControl>
                                    <Textarea 
                                      className="bg-background/50 border-border focus-visible:ring-secondary min-h-[100px]"
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <div className="grid grid-cols-2 gap-4">
                              <FormField
                                control={editForm.control}
                                name="category"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Category</FormLabel>
                                    <FormControl>
                                      <Input className="bg-background/50 border-border focus-visible:ring-secondary" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={editForm.control}
                                name="importance"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Importance</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                      <FormControl>
                                        <SelectTrigger className="bg-background/50 border-border focus:ring-secondary">
                                          <SelectValue placeholder="Select..." />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent className="border-border">
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                            <DialogFooter className="pt-4">
                              <Button type="submit" disabled={updateMemory.isPending} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                                {updateMemory.isPending ? "Recalibrating..." : "Recalibrate"}
                              </Button>
                            </DialogFooter>
                          </form>
                        </Form>
                      </DialogContent>
                    </Dialog>

                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => {
                        if(confirm('Purge memory vector?')) {
                          deleteMemory.mutate({ id: memory.id });
                        }
                      }}
                      disabled={deleteMemory.isPending}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="py-2 flex-1">
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{memory.content}</p>
                </CardContent>
                <CardFooter className="pt-2 text-xs font-mono text-muted-foreground flex justify-between shrink-0">
                  <span className="flex items-center">
                    <Database className="mr-1 h-3 w-3" />
                    {memory.category}
                  </span>
                  <span>{new Date(memory.createdAt).toLocaleDateString()}</span>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
