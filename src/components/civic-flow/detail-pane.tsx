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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { NodeIcon, nodeIcons } from './icons';
import { Separator } from '../ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useI18n } from '@/hooks/use-i18n';
import { cn } from '@/lib/utils';
import { forwardRef, useImperativeHandle, useEffect } from 'react';
import { X } from 'lucide-react';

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
  onClose: () => void;
  className?: string;
};

export type DetailPaneHandle = {
  submit: () => void;
};

export const DetailPane = forwardRef<DetailPaneHandle, DetailPaneProps>(({ node, onNodeUpdate, onNodeDelete, onClose, className }, ref) => {
  const { t, tNodeType } = useI18n();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      label: '',
      description: '',
      cost: 0,
      severity: undefined,
      status: undefined,
      ...node?.data,
    },
  });

  useEffect(() => {
    if (node) {
      form.reset({
        label: '',
        description: '',
        cost: 0,
        severity: undefined,
        status: undefined,
        ...node.data
      });
    }
  }, [node, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (node) {
      onNodeUpdate(node.id, values);
    }
  };

  useImperativeHandle(ref, () => ({
    submit() {
      form.handleSubmit(onSubmit)();
    }
  }));
  
  if (!node) {
    return (
      <div className={cn("p-4", className)}>
        <Card className="h-full border-0 bg-transparent shadow-none">
          <CardHeader className="p-0">
            <CardTitle>{t('noNodeSelected')}</CardTitle>
          </CardHeader>
          <CardContent className="p-0 pt-2">
            <p className="text-sm text-muted-foreground">{t('clickNodeToSeeDetails')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const NodeTypes = Object.keys(nodeIcons) as NodeType[];

  return (
    <div className={cn("overflow-hidden", className)}>
      <Tabs defaultValue="details" className="h-full flex flex-col">
        <CardHeader className="p-4 relative">
            <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
            <div className="flex items-center space-x-2">
                <NodeIcon type={node.data.type} className="h-6 w-6" />
                <CardTitle className='font-headline'>{form.watch('label')}</CardTitle>
            </div>
             <Badge variant="outline" className="w-fit mt-2">{tNodeType(form.watch('type'))}</Badge>
        </CardHeader>

        <div className="px-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">{t('details')}</TabsTrigger>
            <TabsTrigger value="discussion">{t('discussion')}</TabsTrigger>
            <TabsTrigger value="history">{t('history')}</TabsTrigger>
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
                                <FormLabel>{t('label')}</FormLabel>
                                <FormControl>
                                    <Input placeholder={t('nodeLabelPlaceholder')} {...field} />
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
                            <FormLabel>{t('type')}</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder={t('selectNodeTypePlaceholder')} />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {NodeTypes.map(type => (
                                        <SelectItem key={type} value={type}>{tNodeType(type)}</SelectItem>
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
                                <FormLabel>{t('description')}</FormLabel>
                                <FormControl>
                                    <Textarea placeholder={t('detailedDescriptionPlaceholder')} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    <Separator />
                    
                    <div className="grid grid-cols-2 gap-4">
                      {['problem', 'rootCause', 'impediment', 'sideEffect'].includes(form.watch('type')) && (
                        <FormField
                          control={form.control}
                          name="severity"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('severity')}</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder={t('setSeverity')} /></SelectTrigger></FormControl>
                                <SelectContent>
                                  <SelectItem value="low">{t('low')}</SelectItem>
                                  <SelectItem value="medium">{t('medium')}</SelectItem>
                                  <SelectItem value="high">{t('high')}</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                      )}

                      {['solution', 'resource'].includes(form.watch('type')) && (
                        <FormField
                            control={form.control}
                            name="cost"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t('cost')}</FormLabel>
                                    <FormControl>
                                        <Input type="number" placeholder={t('costPlaceholder')} {...field} value={field.value ?? ''} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                      )}

                      {['solution'].includes(form.watch('type')) && (
                        <FormField
                          control={form.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('status')}</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder={t('setStatus')} /></SelectTrigger></FormControl>
                                <SelectContent>
                                  <SelectItem value="idea">{t('idea')}</SelectItem>
                                  <SelectItem value="in-progress">{t('inProgress')}</SelectItem>
                                  <SelectItem value="implemented">{t('implemented')}</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                      )}
                    </div>
                </form>
            </Form>

            <Button variant="destructive" className="w-full mt-8" onClick={() => onNodeDelete(node.id)}>{t('deleteNode')}</Button>
        </TabsContent>

        <TabsContent value="discussion" className="p-4 text-sm text-muted-foreground">
            <p>{t('discussionFutureUpdate')}</p>
        </TabsContent>
        <TabsContent value="history" className="p-4 text-sm text-muted-foreground">
            <p>{t('historyFutureUpdate')}</p>
        </TabsContent>
      </Tabs>
    </div>
  );
});
DetailPane.displayName = "DetailPane";
