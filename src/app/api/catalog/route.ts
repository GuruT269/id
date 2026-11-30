import { activities } from "@/lib/activities";
import { worlds, wellbeingWorld } from "@/lib/worlds";
import { presentActivity } from "@/lib/activity-copy";

export function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get("locale") === "kn" ? "kn" : "en";
  return Response.json({
    worlds,
    wellbeing: wellbeingWorld,
    activities: activities.map((activity) => presentActivity(activity, locale)),
  });
}
