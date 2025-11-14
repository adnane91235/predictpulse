import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CalendarIcon, Plus, X, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const outcomeSchema = z.object({
  key: z.string().min(1, "Outcome key is required"),
  label: z.string().min(1, "Outcome label is required"),
  color: z.string().optional(),
});

const marketSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(200, "Title must be less than 200 characters"),
  description: z.string().min(10, "Description must be at least 10 characters").max(1000, "Description must be less than 1000 characters"),
  category: z.string().min(1, "Category is required"),
  endsAt: z.date({
    required_error: "End date is required",
  }).refine((date) => date > new Date(), "End date must be in the future"),
  liquidityParam: z.number().min(100, "Liquidity parameter must be at least 100").max(10000, "Liquidity parameter must be less than 10000").default(500),
  outcomes: z.array(outcomeSchema).min(2, "At least 2 outcomes are required").max(10, "Maximum 10 outcomes allowed"),
});

type MarketFormData = z.infer<typeof marketSchema>;

const CATEGORIES = [
  "Politics",
  "Sports",
  "Crypto",
  "Business",
  "Science",
  "Entertainment",
  "Technology",
  "Other"
];

export function MarketCreationForm({ onSuccess }: { onSuccess?: () => void }) {
  const [loading, setLoading] = React.useState(false);
  const [outcomes, setOutcomes] = React.useState([
    { key: "YES", label: "Yes", color: "#22c55e" },
    { key: "NO", label: "No", color: "#ef4444" }
  ]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<MarketFormData>({
    resolver: zodResolver(marketSchema),
    defaultValues: {
      liquidityParam: 500,
      outcomes: outcomes,
    },
  });

  const endsAt = watch("endsAt");
  const category = watch("category");

  React.useEffect(() => {
    setValue("outcomes", outcomes);
  }, [outcomes, setValue]);

  const addOutcome = () => {
    if (outcomes.length < 10) {
      setOutcomes([...outcomes, { key: "", label: "", color: "" }]);
    }
  };

  const removeOutcome = (index: number) => {
    if (outcomes.length > 2) {
      setOutcomes(outcomes.filter((_, i) => i !== index));
    }
  };

  const updateOutcome = (index: number, field: keyof typeof outcomes[0], value: string) => {
    const newOutcomes = [...outcomes];
    newOutcomes[index] = { ...newOutcomes[index], [field]: value };
    setOutcomes(newOutcomes);
  };

  const onSubmit = async (data: MarketFormData) => {
    setLoading(true);
    try {
      // Validate outcomes have unique keys
      const keys = new Set(data.outcomes.map(o => o.key));
      if (keys.size !== data.outcomes.length) {
        toast.error("Outcome keys must be unique");
        return;
      }

      const { data: result, error } = await supabase.functions.invoke('admin-create-market', {
        body: {
          title: data.title,
          description: data.description,
          category: data.category,
          endsAt: data.endsAt.toISOString(),
          outcomes: data.outcomes,
          liquidityParam: data.liquidityParam,
        }
      });

      if (error) throw error;

      toast.success(result.message || 'Market created successfully');
      
      // Reset form
      reset();
      setOutcomes([
        { key: "YES", label: "Yes", color: "#22c55e" },
        { key: "NO", label: "No", color: "#ef4444" }
      ]);

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Error creating market:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create market');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Market</CardTitle>
        <CardDescription>Fill in the details to create a new prediction market</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Market Title *</Label>
            <Input
              id="title"
              placeholder="Will Bitcoin reach $100,000 by end of 2025?"
              {...register("title")}
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Detailed description of the market conditions and resolution criteria..."
              rows={4}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description.message}</p>
            )}
          </div>

          {/* Category and End Date Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={category} onValueChange={(value) => setValue("category", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-sm text-destructive">{errors.category.message}</p>
              )}
            </div>

            {/* End Date */}
            <div className="space-y-2">
              <Label>Market End Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !endsAt && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endsAt ? format(endsAt, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endsAt}
                    onSelect={(date) => date && setValue("endsAt", date)}
                    disabled={(date) => date < new Date()}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
              {errors.endsAt && (
                <p className="text-sm text-destructive">{errors.endsAt.message}</p>
              )}
            </div>
          </div>

          {/* Liquidity Parameter */}
          <div className="space-y-2">
            <Label htmlFor="liquidityParam">Liquidity Parameter (b)</Label>
            <Input
              id="liquidityParam"
              type="number"
              placeholder="500"
              {...register("liquidityParam", { valueAsNumber: true })}
            />
            <p className="text-xs text-muted-foreground">
              Controls market depth and price sensitivity. Higher values = less volatile prices. Default: 500
            </p>
            {errors.liquidityParam && (
              <p className="text-sm text-destructive">{errors.liquidityParam.message}</p>
            )}
          </div>

          {/* Outcomes */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Outcomes * (Min: 2, Max: 10)</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addOutcome}
                disabled={outcomes.length >= 10}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Outcome
              </Button>
            </div>

            <div className="space-y-3">
              {outcomes.map((outcome, index) => (
                <div key={index} className="flex gap-2 items-start">
                  <div className="flex-1 grid grid-cols-3 gap-2">
                    <div>
                      <Input
                        placeholder="Key (e.g., YES)"
                        value={outcome.key}
                        onChange={(e) => updateOutcome(index, "key", e.target.value.toUpperCase())}
                      />
                    </div>
                    <div>
                      <Input
                        placeholder="Label (e.g., Yes)"
                        value={outcome.label}
                        onChange={(e) => updateOutcome(index, "label", e.target.value)}
                      />
                    </div>
                    <div>
                      <Input
                        type="color"
                        value={outcome.color || "#888888"}
                        onChange={(e) => updateOutcome(index, "color", e.target.value)}
                      />
                    </div>
                  </div>
                  {outcomes.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeOutcome(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            {errors.outcomes && (
              <p className="text-sm text-destructive">{errors.outcomes.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setOutcomes([
                  { key: "YES", label: "Yes", color: "#22c55e" },
                  { key: "NO", label: "No", color: "#ef4444" }
                ]);
              }}
            >
              Reset Form
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Market
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
