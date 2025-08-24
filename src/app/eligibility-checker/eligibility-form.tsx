"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon, CheckCircle, Loader2, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { eligibilityCheckSchema, type EligibilityCheckFormValues } from "@/lib/schemas";
import { checkEligibilityAction } from "@/app/actions/check-eligibility";
import type { EligibilityCheckerOutput } from "@/ai/flows/eligibility-checker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction } from "@/components/ui/alert-dialog";

export function EligibilityForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<EligibilityCheckerOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<EligibilityCheckFormValues>({
    resolver: zodResolver(eligibilityCheckSchema),
    defaultValues: {
      age: 18,
      weight: 50,
      healthConditions: "None",
      medications: "None",
      recentInfections: "None",
    },
  });

  async function onSubmit(values: EligibilityCheckFormValues) {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await checkEligibilityAction(values);
      if (response.success) {
        setResult(response.data);
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: response.error,
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormField
              control={form.control}
              name="age"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Age</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Your age in years" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="weight"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Weight (kg)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Your weight in kilograms" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="lastDonationDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Last Donation Date (optional)</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                      >
                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="healthConditions"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pre-existing Health Conditions</FormLabel>
                <FormControl>
                  <Textarea placeholder="e.g., Diabetes, Hypertension, or 'None'" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="medications"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Current Medications</FormLabel>
                <FormControl>
                  <Textarea placeholder="e.g., Aspirin, Insulin, or 'None'" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="recentInfections"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Recent Infections or Illnesses</FormLabel>
                <FormControl>
                  <Textarea placeholder="e.g., Cold, Flu in the last month, or 'None'" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" disabled={isLoading} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Check My Eligibility
          </Button>
        </form>
      </Form>
      
      <AlertDialog open={!!result} onOpenChange={(open) => !open && setResult(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 font-headline text-2xl">
              {result?.isEligible ? (
                <CheckCircle className="h-8 w-8 text-green-600" />
              ) : (
                <XCircle className="h-8 w-8 text-destructive" />
              )}
              Eligibility Assessment
            </AlertDialogTitle>
            <AlertDialogDescription className="pt-4 text-base">
              <strong className={result?.isEligible ? 'text-green-700' : 'text-destructive'}>
                {result?.isEligible ? "You are likely eligible to donate!" : "You may not be eligible to donate."}
              </strong>
              <p className="mt-2 text-foreground">{result?.reasoning}</p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setResult(null)}>Close</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
