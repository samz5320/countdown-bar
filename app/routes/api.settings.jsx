import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// PUBLIC route - no auth needed, called by storefront widget
export async function loader({ request }) {
  const url = new URL(request.url);
  const shop = url.searchParams.get("shop");

  if (!shop) {
    return Response.json({ isActive: false });
  }

  try {
    const settings = await prisma.countdownSettings.findFirst({
      where: { shop },
    });

    if (!settings || !settings.isActive) {
      return Response.json({ isActive: false });
    }

    return Response.json(
      {
        isActive: settings.isActive,
        message: settings.message,
        endTime: settings.endTime,
        bgColor: settings.bgColor,
        textColor: settings.textColor,
      },
      {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, max-age=30",
        },
      }
    );
  } catch (e) {
    return Response.json({ isActive: false });
  }
}
