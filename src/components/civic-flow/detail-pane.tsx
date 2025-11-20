'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { CivicNode, NodeData, NodeType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { NodeIcon, nodeIcons } from './icons';
import { Separator } from '../ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

const formSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  description: z.string().optional(),
  type: z.custom<NodeType>(),
  severity: z.enum(['low', 'medium', 'high']).optional(),
  cost: z.coerce.number().optional(),
  status: z.enum(['idea', 'in-progress', 'implemented']).optional(),
});

type DetailPaneProps = {
  node: CivicNode | null;
  onNodeUpdate: (id: string, data: Partial<NodeData>) => void;
  onNodeDelete: (id: string) => void;
  className?: string;
};

export function DetailPane({ node, onNodeUpdate, onNodeDelete, className }: DetailPaneProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: node?.data,
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (node) {
      onNodeUpdate(node.id, values);
    }
  };
  
  if (!node) {
    return (
      <div className={className}>
        <Card className="h-full border-0 bg-transparent shadow-none">
          <CardHeader>
            <CardTitle>No node selected</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Click on a node to see its details and edit it.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const NodeTypes = Object.keys(nodeIcons) as NodeType[];

  return (
    <div className={className}>
      <Tabs defaultValue="details" className="h-full flex flex-col">
        <CardHeader className="p-4">
            <div className="flex items-center space-x-2">
                <NodeIcon type={node.data.type} className="h-6 w-6" />
                <CardTitle className='font-headline'>{node.data.label}</CardTitle>
            </div>
             <Badge variant="outline" className="w-fit mt-2">{node.data.type}</Badge>
        </CardHeader>

        <div className="px-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="discussion">Discussion</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="details" className="flex-grow overflow-auto p-4">
            <Form {...form}>
                <form onBlur={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
                        name="label"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Label</FormLabel>
                                <FormControl>
                                    <Input placeholder="Node label..." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a node type" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {NodeTypes.map(type => (
                                        <SelectItem key={type} value={type}>{type}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl>
                                    <Textarea placeholder="Detailed description..." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    <Separator />
                    
                    <div className="grid grid-cols-2 gap-4">
                      {['problem', 'rootCause', 'impediment'].includes(node.data.type) && (
                        <FormField
                          control={form.control}
                          name="severity"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Severity</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Set severity" /></SelectTrigger></FormControl>
                                <SelectContent>
                                  <SelectItem value="low">Low</SelectItem>
                                  <SelectItem value="medium">Medium</SelectItem>
                                  <SelectItem value="high">High</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                      )}

                      {['solution', 'resource'].includes(node.data.type) && (
                        <FormField
                            control={form.control}
                            name="cost"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Cost</FormLabel>
                                    <FormControl>
                                        <Input type="number" placeholder="Est. cost..." {...field} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                      )}

                      {['solution'].includes(node.data.type) && (
                        <FormField
                          control={form.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Status</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Set status" /></SelectTrigger></FormControl>
                                <SelectContent>
                                  <SelectItem value="idea">Idea</SelectItem>
                                  <SelectItem value="in-progress">In Progress</SelectItem>
                                  <SelectItem value="implemented">Implemented</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                      )}
                    </div>
                </form>
            </Form>

            <Button variant="destructive" className="w-full mt-8" onClick={() => onNodeDelete(node.id)}>Delete Node</Button>
        </TabsContent>

        <TabsContent value="discussion" className="p-4 text-sm text-muted-foreground">
            <p>Discussion threads and comments will be available here in a future update.</p>
        </TabsContent>
        <TabsContent value="history" className="p-4 text-sm text-muted-foreground">
            <p>A wiki-style history of changes to this node will be available here.</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
