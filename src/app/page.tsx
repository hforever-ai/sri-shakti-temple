import React from "react";
import { getRequestLocaleAndProfile, getUiDictionary } from "@/lib/i18n";
import { getTodayAndUpcomingCalendar } from "@/modules/calendar-panchang/services/calendar.service";
import { getDarshanStatusNow, getLeadershipOverview } from "@/modules/core-cms/services/core.service";
import { getTempleNeedsBoard } from "@/modules/giving-needs/services/giving.service";
import { getPatronsWallAndSpotlights } from "@/modules/patrons-spotlight/services/patrons.service";
import { getHomepageDarshanAndGallery } from "@/modules/worship-pujas/services/worship.service";
import { HomePageView } from "@/components/views/HomePageView";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { locale } = await getRequestLocaleAndProfile();
  const dict = await getUiDictionary(locale);

  const [
    { identity, leadership },
    darshanStatus,
    calendarData,
    urgentNeeds,
    patronsData,
    galleryData,
  ] = await Promise.all([
    getLeadershipOverview(),
    getDarshanStatusNow(locale, dict),
    getTodayAndUpcomingCalendar(locale),
    getTempleNeedsBoard(locale, { urgentOnly: true }),
    getPatronsWallAndSpotlights(),
    getHomepageDarshanAndGallery(locale),
  ]);

  return (
    <HomePageView
      dict={dict}
      identity={identity}
      leadership={leadership}
      darshanStatus={darshanStatus}
      todayPanchang={calendarData.todayPanchang}
      events={calendarData.events}
      urgentNeeds={urgentNeeds}
      spotlights={patronsData.spotlights}
      businessPartners={patronsData.businessPartners}
      latestDarshan={galleryData.latestDarshan}
      featuredGallery={galleryData.featuredGallery}
      deities={galleryData.deities}
    />
  );
}
