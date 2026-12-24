import { test, expect } from "@playwright/test";
import { events } from "../lib/content";

const pages = ["/","/about","/events","/indradhanush","/legacy","/team","/gallery","/ideas","/first-years","/announcements","/contact","/core",...events.map(event=>"/events/"+event.slug)];

for (const width of [360,390,768,1024,1440,1920]) {
  test(`public pages respond without horizontal overflow at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900});
    for (const path of pages) {
      const response = await page.goto(path);
      expect(response?.ok(),path).toBeTruthy();
      await expect(page.getByRole("heading",{level:1}),path).toBeVisible();
      await page.evaluate(()=>document.fonts.ready);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),path).toBe(true);
    }
  });
}

test("navigation and theme are functional on mobile",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  await page.getByRole("button",{name:"Switch to light mode"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme","light");
  await page.getByRole("button",{name:"Open navigation"}).click();
  await page.getByRole("navigation",{name:"Mobile navigation"}).getByRole("link",{name:"Events",exact:true}).click();
  await expect(page).toHaveURL(/\/events$/);
  await expect(page.getByRole("navigation",{name:"Mobile navigation"})).toHaveCount(0);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme","light");
});

test("event search, category filter, archive and details",async({page})=>{
  await page.goto("/events");
  await expect(page.locator(".event-card")).toHaveCount(8);
  await page.getByRole("searchbox",{name:"Search events"}).fill("Debate Relay");
  await expect(page.locator(".event-card")).toHaveCount(1);
  await page.getByRole("link",{name:"Event details",exact:true}).click();
  await expect(page.getByRole("heading",{level:1,name:"Debate Relay"})).toBeVisible();
  await expect(page.getByRole("heading",{name:"Registration isn’t open yet"})).toBeVisible();
  await page.goto("/events");
  await page.getByRole("combobox",{name:"Category"}).selectOption("Debate");
  await expect(page.locator(".event-card")).toHaveCount(2);
  await page.getByRole("button",{name:"Past events"}).click();
  await expect(page.getByRole("heading",{name:"The event archive is waiting for club records"})).toBeVisible();
});

test("roadmap views, FAQ and unavailable backend forms",async({page})=>{
  await page.goto("/indradhanush");
  await expect(page.locator(".timeline-row")).toHaveCount(6);
  await page.getByRole("button",{name:"Month view"}).click();
  await expect(page.locator(".calendar-month")).toHaveCount(6);
  await page.goto("/first-years");
  await page.getByText("Do I need to be a good speaker already?",{exact:true}).click();
  await expect(page.getByText("No. You can start",{exact:false})).toBeVisible();
  await page.goto("/ideas");
  await expect(page.getByRole("button",{name:"Submission unavailable"})).toBeDisabled();
  await page.goto("/core");
  await expect(page.getByRole("button",{name:"Sign-in unavailable"})).toBeDisabled();
});
