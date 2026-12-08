import { NextResponse } from "next/server";
import { queryOne } from "@/lib/db";

export async function GET() {
  const counts = await queryOne<{
    deities_count: string;
    needs_count: string;
    donations_count: string;
    pledges_count: string;
  }>(
    `SELECT (SELECT COUNT(*)::text FROM deities) AS deities_count,
            (SELECT COUNT(*)::text FROM temple_needs) AS needs_count,
            (SELECT COUNT(*)::text FROM donations WHERE payment_status = 'SUCCEEDED') AS donations_count,
            (SELECT COUNT(*)::text FROM need_pledges) AS pledges_count`
  );

  const metrics = [
    "# HELP sst_deities_total Total sacred shrines configured in PostgreSQL",
    "# TYPE sst_deities_total gauge",
    `sst_deities_total ${counts?.deities_count ?? 0}`,
    "# HELP sst_temple_needs_total Total Temple Needs records",
    "# TYPE sst_temple_needs_total gauge",
    `sst_temple_needs_total ${counts?.needs_count ?? 0}`,
    "# HELP sst_donations_succeeded_total Completed financial donations",
    "# TYPE sst_donations_succeeded_total counter",
    `sst_donations_succeeded_total ${counts?.donations_count ?? 0}`,
    "# HELP sst_need_pledges_total Total Bucket 1 and Bucket 2 pledges",
    "# TYPE sst_need_pledges_total counter",
    `sst_need_pledges_total ${counts?.pledges_count ?? 0}`,
  ].join("\n");

  return new NextResponse(metrics + "\n", {
    status: 200,
    headers: { "Content-Type": "text/plain; version=0.0.4; charset=utf-8" },
  });
}
