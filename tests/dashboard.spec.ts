import { test, expect } from "@playwright/test";
import { events } from "../lib/content";
const fixture = {
  member: "Synthetic test member",
  registrations: 1,
  ideas: 1,
  active: 0,
  colleges: 1,
  attendance: 0,
  monthly: [{ month: "2026-12", count: 1 }],
  events: events.map((e) => ({
    ...e,
    status: "projected",
    event_date: null,
    venue: "",
    questions: [],
    accepting: false,
    deadline: null,
    capacity: null,
    archived: false,
    registered: 0,
  })),
  content: [],
  photos: [],
  mediaBytes: 0,
};
for (const width of [360, 768, 1440])
  test(
    "dashboard navigation and layout at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route("**/api/dashboard", (route) =>
        route.fulfill({ json: fixture }),
      );
      await page.route("**/api/participants", (route) =>
        route.fulfill({
          json: {
            participants: [
              {
                id: "test",
                name: "Synthetic participant with a lengthy name",
                email: "example-long-email@example.org",
                college: "Example College",
                phone: "0000000000",
                created_at: "2026-12-25T00:00:00Z",
                cancelled: false,
                attended: false,
                answers: [],
              },
            ],
          },
        }),
      );
      await page.route("**/api/listIdeas", (route) =>
        route.fulfill({
          json: {
            ideas: [
              {
                id: "test",
                author: null,
                title: "Synthetic suggestion",
                description: "Test only",
                category: "Other ideas",
                status: "Submitted",
                created_at: "2026-12-25T00:00:00Z",
              },
            ],
          },
        }),
      );
      await page.route("**/api/listReports", (route) =>
        route.fulfill({ json: { reports: [] } }),
      );
      await page.goto("/core/dashboard");
      const nav = page.getByRole("navigation", { name: "Dashboard sections" });
      for (const name of [
        "Overview",
        "Events",
        "Participants",
        "Idea Box",
        "Gallery",
        "Website content",
        "Private reports",
      ]) {
        await nav.getByRole("button", { name, exact: true }).click();
        await expect(
          page.getByRole("heading", { level: 1, name, exact: true }),
        ).toBeVisible();
        if (name === "Participants")
          await expect(
            page.getByText("Synthetic participant with a lengthy name"),
          ).toBeVisible();
        if (name === "Idea Box")
          await expect(page.getByText("Synthetic suggestion")).toBeVisible();
        expect(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth <=
              document.documentElement.clientWidth + 1,
          ),
          name,
        ).toBe(true);
      }
      await nav.getByRole("button", { name: "Events", exact: true }).click();
      await page.getByRole("button", { name: "New event" }).click();
      await page.getByRole("button", { name: "Add question" }).click();
      await expect(page.getByLabel("Question 1")).toBeVisible();
    },
  );
test("unauthenticated dashboard does not display private data", async ({
  page,
}) => {
  await page.route("**/api/dashboard", (route) =>
    route.fulfill({ status: 401, json: { error: "Sign in required." } }),
  );
  await page.goto("/core/dashboard");
  await expect(
    page.getByRole("link", { name: "Go to core login" }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Dashboard sections" }),
  ).toHaveCount(0);
});
