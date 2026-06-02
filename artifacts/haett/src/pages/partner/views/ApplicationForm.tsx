import { useState } from "react";
import { useSubmitApplication, ApplicationInputPartnerType, getGetMeQueryKey } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const applicationSchema = z.object({
  partner_type: z.nativeEnum(ApplicationInputPartnerType),
  business_name: z.string().min(1, "Business name is required"),
  phone: z.string().optional(),
  website: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  audience_size: z.coerce.number().min(0).optional().or(z.literal("").transform(() => undefined)),
  description: z.string().max(500, "Maximum 500 characters").optional(),
});

type ApplicationFormValues = z.infer<typeof applicationSchema>;

export default function ApplicationForm() {
  const queryClient = useQueryClient();
  const submitMutation = useSubmitApplication();
  const [isFadingOut, setIsFadingOut] = useState(false);

  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      partner_type: ApplicationInputPartnerType.Affiliate,
      business_name: "",
      phone: "",
      website: "",
      audience_size: "" as any,
      description: "",
    },
  });

  const descriptionValue = form.watch("description") || "";
  const isDescriptionOverLimit = descriptionValue.length > 450;
  
  const partnerType = form.watch("partner_type");
  const businessName = form.watch("business_name");
  const isFormValid = !!partnerType && !!businessName && businessName.trim().length > 0;

  const onSubmit = (values: ApplicationFormValues) => {
    submitMutation.mutate(
      { data: values },
      {
        onSuccess: () => {
          setIsFadingOut(true);
          setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          }, 300); // 300ms crossfade
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div 
        className={`haett-card w-full max-w-[640px] p-8 transition-opacity duration-300 ${isFadingOut ? "opacity-0" : "opacity-100 animate-fade-up"}`}
      >
        <h1 className="font-display text-2xl font-bold mb-6 text-foreground">Apply to Become a Haett Partner</h1>
        
        {submitMutation.isError && (
          <Alert variant="destructive" className="mb-6 bg-red-500/10 border-red-500/20 text-red-400">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Something went wrong. Please try again.
            </AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            
            <FormField
              control={form.control}
              name="partner_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[var(--color-text-secondary)]">Partner Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="haett-input">
                        <SelectValue placeholder="Select type..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-[var(--color-bg-elevated)] border-[var(--color-border)] text-foreground">
                      {Object.values(ApplicationInputPartnerType).map((type) => (
                        <SelectItem key={type} value={type} className="focus:bg-[var(--color-bg-secondary)] focus:text-white">
                          {type.replace("_", " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="business_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[var(--color-text-secondary)]">Business / Brand Name *</FormLabel>
                  <FormControl>
                    <Input className="haett-input" placeholder="Your brand name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[var(--color-text-secondary)]">Contact Phone</FormLabel>
                    <FormControl>
                      <Input type="tel" className="haett-input" placeholder="+1..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="audience_size"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[var(--color-text-secondary)]">Estimated Audience Size</FormLabel>
                    <FormControl>
                      <Input type="number" className="haett-input" placeholder="e.g. 10000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[var(--color-text-secondary)]">Website or Social Link</FormLabel>
                  <FormControl>
                    <Input className="haett-input" placeholder="https://instagram.com/yourhandle" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <div className="flex justify-between items-center mb-2">
                    <FormLabel className="text-[var(--color-text-secondary)] mb-0">About You</FormLabel>
                    <span className={`text-xs ${isDescriptionOverLimit ? 'text-red-400 font-medium' : 'text-[var(--color-text-tertiary)]'}`}>
                      {descriptionValue.length} / 500
                    </span>
                  </div>
                  <FormControl>
                    <Textarea 
                      className="haett-input resize-none min-h-[100px]" 
                      placeholder="Tell us about yourself and how you plan to promote Haett..." 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full haett-btn-primary mt-4"
              disabled={!isFormValid || submitMutation.isPending || isFadingOut}
            >
              {submitMutation.isPending ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
              {submitMutation.isPending ? "Submitting..." : "Submit Application"}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
