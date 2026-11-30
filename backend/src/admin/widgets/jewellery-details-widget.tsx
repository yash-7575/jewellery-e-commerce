import { defineWidgetConfig } from "@medusajs/admin-sdk";
import type { DetailWidgetProps, AdminProduct } from "@medusajs/framework/types";
import { Button, Container, Heading, Input, Label, Select, Switch, Text } from "@medusajs/ui";
import { useState } from "react";

const METALS = [
  { value: "1g-gold", label: "One Gram Gold" },
  { value: "antique-gold", label: "Antique Gold" },
  { value: "rose-gold", label: "Rose Gold Plated" },
  { value: "american-diamond", label: "American Diamond" },
  { value: "oxidised-silver", label: "Oxidised Silver" },
];

const GEMSTONES = [
  { value: "diamond", label: "AD / Zirconia" },
  { value: "polki", label: "Kundan / Polki" },
  { value: "emerald", label: "Emerald / Kempu" },
  { value: "ruby", label: "Ruby" },
  { value: "pearl", label: "Pearl / Moti" },
  { value: "none", label: "None" },
];

const JewelleryDetailsWidget = ({ data: product }: DetailWidgetProps<AdminProduct>) => {
  const meta = (product.metadata ?? {}) as Record<string, unknown>;

  const [metal, setMetal] = useState(String(meta.metal ?? "1g-gold"));
  const [gemstone, setGemstone] = useState(String(meta.gemstone ?? "none"));
  const [weightG, setWeightG] = useState(String(meta.weight_g ?? ""));
  const [size, setSize] = useState(String(meta.size ?? ""));
  const [compareAtInr, setCompareAtInr] = useState(String(meta.compare_at_inr ?? ""));
  const [isFeatured, setIsFeatured] = useState(Boolean(meta.is_featured));
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setStatusMessage(null);
    try {
      const nextMetadata = {
        ...meta,
        metal,
        gemstone,
        weight_g: weightG ? Number(weightG) : undefined,
        size: size.trim() || undefined,
        compare_at_inr: compareAtInr ? Number(compareAtInr) : undefined,
        is_featured: isFeatured,
      };

      const res = await fetch(`/admin/products/${product.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ metadata: nextMetadata }),
      });

      if (!res.ok) {
        throw new Error(`Failed to update jewellery attributes (${res.status})`);
      }
      setStatusMessage("Saved jewellery specifications.");
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : "Could not save specifications.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">SanShubh Alankar Jewellery Specifications</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Metal, gemstone, weight, and storefront display metadata
          </Text>
        </div>
        <Button size="small" isLoading={saving} onClick={handleSave}>
          Save specs
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 px-6 py-4 md:grid-cols-2">
        <div className="flex flex-col gap-y-2">
          <Label>Metal</Label>
          <Select value={metal} onValueChange={setMetal}>
            <Select.Trigger>
              <Select.Value placeholder="Select metal" />
            </Select.Trigger>
            <Select.Content>
              {METALS.map((m) => (
                <Select.Item key={m.value} value={m.value}>
                  {m.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>

        <div className="flex flex-col gap-y-2">
          <Label>Gemstone</Label>
          <Select value={gemstone} onValueChange={setGemstone}>
            <Select.Trigger>
              <Select.Value placeholder="Select gemstone" />
            </Select.Trigger>
            <Select.Content>
              {GEMSTONES.map((g) => (
                <Select.Item key={g.value} value={g.value}>
                  {g.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>

        <div className="flex flex-col gap-y-2">
          <Label htmlFor="sanshubh-weight">Weight (grams)</Label>
          <Input
            id="sanshubh-weight"
            type="number"
            step="0.01"
            min="0"
            value={weightG}
            onChange={(e) => setWeightG(e.target.value)}
            placeholder="e.g. 14.5"
          />
        </div>

        <div className="flex flex-col gap-y-2">
          <Label htmlFor="sanshubh-size">Size / Dimensions</Label>
          <Input
            id="sanshubh-size"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            placeholder="e.g. Ring size 12, 16 inch"
          />
        </div>

        <div className="flex flex-col gap-y-2">
          <Label htmlFor="sanshubh-compare">Compare-at Price (INR)</Label>
          <Input
            id="sanshubh-compare"
            type="number"
            min="0"
            value={compareAtInr}
            onChange={(e) => setCompareAtInr(e.target.value)}
            placeholder="Optional original INR price"
          />
        </div>

        <div className="flex items-center gap-x-3 pt-6">
          <Switch
            id="sanshubh-featured"
            checked={isFeatured}
            onCheckedChange={setIsFeatured}
          />
          <Label htmlFor="sanshubh-featured">Feature on storefront</Label>
        </div>
      </div>

      {statusMessage && (
        <div className="px-6 py-3">
          <Text size="small" className="text-ui-fg-subtle">
            {statusMessage}
          </Text>
        </div>
      )}
    </Container>
  );
};

export const config = defineWidgetConfig({
  zone: "product.details.after",
});

export default JewelleryDetailsWidget;
