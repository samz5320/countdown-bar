import { useState } from "react";
import { useFetcher, useLoaderData } from "react-router";
import {
  Page, Card, FormLayout, TextField, Button,
  Select, Banner, BlockStack, Text, InlineStack
} from "@shopify/polaris";
import { PrismaClient } from "@prisma/client";
import { authenticate } from "../shopify.server";

const prisma = new PrismaClient();

// ── Load saved settings from DB ──────────────────────────────────────────────
export async function loader({ request }) {
  const { session } = await authenticate.admin(request);
  const settings = await prisma.countdownSettings.findFirst({
    where: { shop: session.shop },
  });
  return { settings };
}

// ── Save settings to DB ───────────────────────────────────────────────────────
export async function action({ request }) {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();

  const data = {
    shop: session.shop,
    message: formData.get("message"),
    endTime: formData.get("endTime"),
    bgColor: formData.get("bgColor"),
    textColor: formData.get("textColor"),
    isActive: formData.get("isActive") === "true",
  };

  await prisma.countdownSettings.upsert({
    where: { shop: session.shop },
    update: data,
    create: data,
  });

  return { success: true };
}

// ── Dashboard UI ──────────────────────────────────────────────────────────────
export default function Index() {
  const { settings } = useLoaderData();
  const fetcher = useFetcher();
  const isSaving = fetcher.state !== "idle";
  const saved = fetcher.data?.success;

  const [message, setMessage] = useState(settings?.message || "🔥 Flash Sale — Free shipping on all orders!");
  const [endTime, setEndTime] = useState(settings?.endTime || "");
  const [bgColor, setBgColor] = useState(settings?.bgColor || "#ff6b35");
  const [textColor, setTextColor] = useState(settings?.textColor || "#ffffff");
  const [isActive, setIsActive] = useState(settings?.isActive ?? true);

  const bgOptions = [
    { label: "🟠 Orange (urgency)", value: "#ff6b35" },
    { label: "🔴 Red (hot sale)", value: "#e53e3e" },
    { label: "🟢 Green (eco/fresh)", value: "#276749" },
    { label: "🔵 Blue (trust)", value: "#2b6cb0" },
    { label: "⚫ Black (luxury)", value: "#1a1a1a" },
  ];

  const textOptions = [
    { label: "White", value: "#ffffff" },
    { label: "Black", value: "#000000" },
    { label: "Yellow", value: "#ffd700" },
  ];

  return (
    <Page title="⏳ Countdown Bar" subtitle="Show a live countdown banner on your storefront">

      {saved && (
        <Banner tone="success" title="Settings saved! Your bar will update on the storefront." />
      )}

      <BlockStack gap="500">

        {/* Preview */}
        <Card>
          <BlockStack gap="300">
            <Text variant="headingMd">Live Preview</Text>
            <div style={{
              background: bgColor,
              color: textColor,
              padding: "12px 20px",
              borderRadius: "8px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: "sans-serif",
              fontSize: "14px",
              fontWeight: "500",
            }}>
              <span>{message}</span>
              <span style={{ fontWeight: "700", letterSpacing: "1px" }}>
                ⏱ 02:47:00
              </span>
            </div>
          </BlockStack>
        </Card>

        {/* Settings Form */}
        <Card>
          <fetcher.Form method="POST">
            <BlockStack gap="400">
              <Text variant="headingMd">Bar Settings</Text>

              <FormLayout>
                <TextField
                  label="Message"
                  name="message"
                  value={message}
                  onChange={setMessage}
                  helpText="The text shown in the countdown bar"
                  autoComplete="off"
                />

                <TextField
                  label="Sale End Date & Time"
                  name="endTime"
                  type="datetime-local"
                  value={endTime}
                  onChange={setEndTime}
                  helpText="The bar will auto-hide after this time"
                  autoComplete="off"
                />

                <InlineStack gap="400">
                  <Select
                    label="Bar Background Color"
                    name="bgColor"
                    options={bgOptions}
                    value={bgColor}
                    onChange={setBgColor}
                  />
                  <Select
                    label="Text Color"
                    name="textColor"
                    options={textOptions}
                    value={textColor}
                    onChange={setTextColor}
                  />
                </InlineStack>

                <Select
                  label="Bar Status"
                  name="isActive"
                  options={[
                    { label: "✅ Active — show on store", value: "true" },
                    { label: "⏸ Paused — hide from store", value: "false" },
                  ]}
                  value={String(isActive)}
                  onChange={(v) => setIsActive(v === "true")}
                />
              </FormLayout>

              <Button submit variant="primary" loading={isSaving}>
                {isSaving ? "Saving..." : "Save & Publish"}
              </Button>
            </BlockStack>
          </fetcher.Form>
        </Card>

      </BlockStack>
    </Page>
  );
}