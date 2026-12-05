import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  Database,
  Cloud,
  BookOpen,
  CalendarClock,
  Users,
  FileEdit,
  Plus,
  ArrowRight,
} from "lucide-react";
import { requireSuperAdmin } from "@/lib/auth/session";
import {
  connectToDatabase,
  getDatabaseStatus,
  isDatabaseConfigured,
} from "@/lib/db/connection";
import { getCloudinaryStatus } from "@/lib/cloudinary/config";
import { CourseModel } from "@/models/Course";
import { CourseBatchModel } from "@/models/CourseBatch";
import { FacultyModel } from "@/models/Faculty";
import { ApplicationModel } from "@/models/Application";
import { EnquiryModel } from "@/models/Enquiry";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";

export const metadata: Metadata = {
  title: "Super Admin Dashboard | Insider Sri Lanka",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const admin = await requireSuperAdmin();
  const databaseStatus = getDatabaseStatus();
  const cloudinaryStatus = getCloudinaryStatus();

  let metrics: {
    totalCourses: number;
    publishedCourses: number;
    draftCourses: number;
    upcomingBatches: number;
    openBatches: number;
    totalFaculty: number;
    publishedFaculty: number;
    newApplications: number;
    pendingReviewApplications: number;
    approvedApplications: number;
    rejectedApplications: number;
    newEnquiries: number;
    overdueFollowUps: number;
    recentApplications: {
      id: string;
      referenceCode: string;
      fullName: string;
      status: string;
    }[];
    recentEnquiries: {
      id: string;
      enquiryReference: string;
      fullName: string;
      inquiryLabel: string;
      status: string;
    }[];
  } | null = null;

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const now = new Date();
      const [
        totalCourses,
        publishedCourses,
        draftCourses,
        upcomingBatches,
        openBatches,
        totalFaculty,
        publishedFaculty,
        newApplications,
        pendingReviewApplications,
        approvedApplications,
        rejectedApplications,
        newEnquiries,
        overdueFollowUps,
        recentApps,
        recentEnqs,
      ] = await Promise.all([
        CourseModel.countDocuments(),
        CourseModel.countDocuments({ publicationStatus: "PUBLISHED" }),
        CourseModel.countDocuments({ publicationStatus: "DRAFT" }),
        CourseBatchModel.countDocuments({ status: "UPCOMING" }),
        CourseBatchModel.countDocuments({
          status: "OPEN",
          applicationsOpen: true,
        }),
        FacultyModel.countDocuments(),
        FacultyModel.countDocuments({ publicationStatus: "PUBLISHED" }),
        ApplicationModel.countDocuments({ status: "NEW" }),
        ApplicationModel.countDocuments({
          status: { $in: ["CONTACTED", "IN_REVIEW"] },
        }),
        ApplicationModel.countDocuments({ status: "APPROVED" }),
        ApplicationModel.countDocuments({ status: "REJECTED" }),
        EnquiryModel.countDocuments({ status: "NEW" }),
        EnquiryModel.countDocuments({
          nextFollowUpAt: { $ne: null, $lt: now },
          status: { $nin: ["RESOLVED", "CLOSED", "ARCHIVED"] },
        }),
        ApplicationModel.find()
          .sort({ submittedAt: -1 })
          .limit(5)
          .select({ _id: 1, referenceCode: 1, fullName: 1, status: 1 })
          .lean(),
        EnquiryModel.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .select({
            _id: 1,
            enquiryReference: 1,
            fullName: 1,
            inquiryLabel: 1,
            status: 1,
          })
          .lean(),
      ]);
      metrics = {
        totalCourses,
        publishedCourses,
        draftCourses,
        upcomingBatches,
        openBatches,
        totalFaculty,
        publishedFaculty,
        newApplications,
        pendingReviewApplications,
        approvedApplications,
        rejectedApplications,
        newEnquiries,
        overdueFollowUps,
        recentApplications: recentApps.map((a) => ({
          id: a._id.toString(),
          referenceCode: a.referenceCode,
          fullName: a.fullName,
          status: a.status,
        })),
        recentEnquiries: recentEnqs.map((e) => ({
          id: e._id.toString(),
          enquiryReference: e.enquiryReference,
          fullName: e.fullName,
          inquiryLabel: e.inquiryLabel,
          status: e.status,
        })),
      };
    } catch {
      metrics = null;
    }
  }

  return (
    <AdminWorkspaceShell admin={admin} title="Super Admin Dashboard">
      <div className="space-y-6">
        {/* Infrastructure & Session Cards */}
        <div className="grid gap-5 md:grid-cols-3">
          <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#46266e] text-[#d8b875]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7145a0]">
                  Authenticated Session
                </p>
                <h2 className="font-geist text-lg font-medium text-[#1d1230]">
                  {admin.email}
                </h2>
              </div>
            </div>
            <p className="mt-4 border-t border-[#46266e]/10 pt-3 text-xs text-[#5a4875]">
              Role: <strong className="text-[#1d1230]">{admin.role}</strong>
            </p>
          </section>

          <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#46266e] text-[#d8b875]">
                <Database className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7145a0]">
                  Database Persistence
                </p>
                <h2 className="font-geist text-lg font-medium text-[#1d1230]">
                  {databaseStatus.connected ? "Connected" : "Configured"}
                </h2>
              </div>
            </div>
            <p className="mt-4 border-t border-[#46266e]/10 pt-3 text-xs text-[#5a4875]">
              Environment:{" "}
              <strong className="text-[#1d1230]">
                {databaseStatus.environment}
              </strong>
            </p>
          </section>

          <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#46266e] text-[#d8b875]">
                <Cloud className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7145a0]">
                  Media Storage
                </p>
                <h2 className="font-geist text-lg font-medium text-[#1d1230]">
                  {cloudinaryStatus.configured
                    ? "Cloudinary Ready"
                    : "Not Configured"}
                </h2>
              </div>
            </div>
            <p className="mt-4 border-t border-[#46266e]/10 pt-3 text-xs text-[#5a4875]">
              Cloud:{" "}
              <strong className="text-[#1d1230]">
                {cloudinaryStatus.cloudName ?? "Pending env setup"}
              </strong>
            </p>
          </section>
        </div>

        {/* Academic Metrics */}
        <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#46266e]/10 pb-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#7145a0]">
                Academic Overview
              </p>
              <h2 className="font-geist text-xl font-medium text-[#1d1230]">
                Courses, Batches &amp; Faculty
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin/courses/new"
                className="font-geist inline-flex items-center gap-1.5 rounded-full bg-[#46266e] px-4 py-2 text-xs font-medium text-[#f7f3fa] hover:bg-[#7145a0]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create Course</span>
              </Link>
              <Link
                href="/admin/batches/new"
                className="font-geist inline-flex items-center gap-1.5 rounded-full border border-[#46266e]/25 px-4 py-2 text-xs font-medium text-[#1d1230] hover:bg-[#eee8f3]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Batch</span>
              </Link>
              <Link
                href="/admin/faculty/new"
                className="font-geist inline-flex items-center gap-1.5 rounded-full border border-[#46266e]/25 px-4 py-2 text-xs font-medium text-[#1d1230] hover:bg-[#eee8f3]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Faculty</span>
              </Link>
            </div>
          </div>

          {metrics ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-[#f7f3fa] p-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7145a0]">
                  Courses
                </p>
                <p className="mt-1 font-geist text-2xl font-medium text-[#1d1230]">
                  {metrics.totalCourses}
                </p>
                <p className="mt-1 text-xs text-[#5a4875]">
                  {metrics.publishedCourses} published · {metrics.draftCourses}{" "}
                  draft
                </p>
              </div>
              <div className="rounded-xl bg-[#f7f3fa] p-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7145a0]">
                  Open Batches
                </p>
                <p className="mt-1 font-geist text-2xl font-medium text-[#1d1230]">
                  {metrics.openBatches}
                </p>
                <p className="mt-1 text-xs text-[#5a4875]">
                  {metrics.upcomingBatches} upcoming
                </p>
              </div>
              <div className="rounded-xl bg-[#f7f3fa] p-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7145a0]">
                  Faculty Profiles
                </p>
                <p className="mt-1 font-geist text-2xl font-medium text-[#1d1230]">
                  {metrics.totalFaculty}
                </p>
                <p className="mt-1 text-xs text-[#5a4875]">
                  {metrics.publishedFaculty} published
                </p>
              </div>
              <div className="rounded-xl bg-[#f7f3fa] p-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7145a0]">
                  Applications
                </p>
                <p className="mt-1 font-geist text-2xl font-medium text-[#1d1230]">
                  {metrics.newApplications} New
                </p>
                <p className="mt-1 text-xs text-[#5a4875]">
                  {metrics.pendingReviewApplications} in review ·{" "}
                  {metrics.approvedApplications} approved ·{" "}
                  {metrics.rejectedApplications} rejected
                </p>
              </div>
              <div className="rounded-xl bg-[#f7f3fa] p-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7145a0]">
                  Enquiries CRM
                </p>
                <p className="mt-1 font-geist text-2xl font-medium text-[#1d1230]">
                  {metrics.newEnquiries} New
                </p>
                <p className="mt-1 text-xs text-[#5a4875]">
                  {metrics.overdueFollowUps} overdue follow-ups
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs text-[#5a4875]">
              Database is not configured in this environment. Configure{" "}
              <code className="font-mono">MONGODB_URI</code> to view live
              academic counts.
            </p>
          )}
        </section>

        {metrics ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-geist text-lg font-medium text-[#1d1230]">
                  Recent Applications
                </h2>
                <Link
                  href="/admin/applications"
                  className="text-xs font-medium text-[#46266e] hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="mt-4 space-y-2.5">
                {metrics.recentApplications.length === 0 ? (
                  <p className="text-xs text-[#5a4875]">
                    No applications submitted yet.
                  </p>
                ) : (
                  metrics.recentApplications.map((app) => (
                    <Link
                      key={app.id}
                      href={`/admin/applications/${app.id}`}
                      className="flex items-center justify-between rounded-xl bg-[#f7f3fa] px-4 py-2.5 text-xs hover:bg-[#eee8f3]"
                    >
                      <div>
                        <span className="font-mono font-semibold text-[#46266e]">
                          {app.referenceCode}
                        </span>{" "}
                        <span className="text-[#1d1230]">· {app.fullName}</span>
                      </div>
                      <span className="font-medium text-[#7145a0]">
                        {app.status}
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-[#46266e]/15 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-geist text-lg font-medium text-[#1d1230]">
                  Recent Enquiries
                </h2>
                <Link
                  href="/admin/enquiries"
                  className="text-xs font-medium text-[#46266e] hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="mt-4 space-y-2.5">
                {metrics.recentEnquiries.length === 0 ? (
                  <p className="text-xs text-[#5a4875]">
                    No enquiries recorded yet.
                  </p>
                ) : (
                  metrics.recentEnquiries.map((enq) => (
                    <Link
                      key={enq.id}
                      href={`/admin/enquiries/${enq.id}`}
                      className="flex items-center justify-between rounded-xl bg-[#f7f3fa] px-4 py-2.5 text-xs hover:bg-[#eee8f3]"
                    >
                      <div>
                        <span className="font-mono font-semibold text-[#46266e]">
                          {enq.enquiryReference}
                        </span>{" "}
                        <span className="text-[#1d1230]">· {enq.fullName}</span>
                      </div>
                      <span className="font-medium text-[#7145a0]">
                        {enq.status}
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </section>
          </div>
        ) : null}

        {/* Quick Navigation */}
        <div className="grid gap-4 md:grid-cols-4">
          {[
            {
              title: "Course Management",
              href: "/admin/courses",
              icon: BookOpen,
              desc: "Manage programmes, fees, schedules & curricula.",
            },
            {
              title: "Batch Management",
              href: "/admin/batches",
              icon: CalendarClock,
              desc: "Manage intakes, dates & application windows.",
            },
            {
              title: "Faculty Directory",
              href: "/admin/faculty",
              icon: Users,
              desc: "Manage academic profiles & course assignments.",
            },
            {
              title: "Website CMS",
              href: "/admin/cms",
              icon: FileEdit,
              desc: "Edit section drafts & SEO metadata.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-[#46266e]/15 bg-white p-5 transition-all hover:border-[#7145a0] hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <Icon className="h-5 w-5 text-[#46266e]" />
                  <ArrowRight className="h-4 w-4 text-[#7145a0] transition-transform group-hover:translate-x-1" />
                </div>
                <h3 className="mt-3 font-geist text-base font-medium text-[#1d1230]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-[#5a4875]">{item.desc}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </AdminWorkspaceShell>
  );
}
