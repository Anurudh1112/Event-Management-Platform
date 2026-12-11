
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Globe,
  Users,
  Clock3,
  ArrowUpRight,
  Plus,
  Activity,
  FileText,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import api from "../lib/api";
import { useAuth } from "../context/AuthContext";

interface DashboardStats {
  totalEvents: number;
  publishedEvents: number;
  draftEvents: number;
  totalRegistrations: number;
  confirmedRegistrations: number;
  upcomingEvents: number;
}

interface RecentRegistration {
  _id: string;
  registrationId: string;
  participantName: string;
  participantEmail: string;
  ticketCategory: string;
  status: "confirmed" | "cancelled";
  createdAt: string;
  event?: {
    title: string;
    eventDate: string;
  };
}

interface EventPerformance {
  eventId: string;
  title: string;
  registrations: number;
}

interface DashboardResponse {
  stats: DashboardStats;
  recentRegistrations: RecentRegistration[];
  eventPerformance: EventPerformance[];
}

const Dashboard = () => {
  const { organization } = useAuth();

  const [stats, setStats] = useState<DashboardStats>({
    totalEvents: 0,
    publishedEvents: 0,
    draftEvents: 0,
    totalRegistrations: 0,
    confirmedRegistrations: 0,
    upcomingEvents: 0,
  });

  const [recentRegistrations, setRecentRegistrations] = useState<
    RecentRegistration[]
  >([]);

  const [eventPerformance, setEventPerformance] = useState<
    EventPerformance[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        const response = await api.get<DashboardResponse>(
          "/dashboard/stats"
        );

        if (isMounted) {
          setStats(response.data.stats);
          setRecentRegistrations(
            response.data.recentRegistrations || []
          );
          setEventPerformance(
            response.data.eventPerformance || []
          );
          setError("");
        }
      } catch {
        if (isMounted) {
          setError(
            "Unable to load dashboard information. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const statCards: {
    label: string;
    value: number;
    icon: LucideIcon;
    description: string;
    iconStyle: string;
  }[] = [
    {
      label: "Total Events",
      value: stats.totalEvents,
      icon: CalendarDays,
      description: "Events created by your organization",
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      label: "Published Events",
      value: stats.publishedEvents,
      icon: Globe,
      description: "Events visible to the public",
      iconStyle: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Draft Events",
      value: stats.draftEvents,
      icon: FileText,
      description: "Events not yet published",
      iconStyle: "bg-amber-50 text-amber-600",
    },
    {
      label: "Total Registrations",
      value: stats.totalRegistrations,
      icon: Users,
      description: "All participant registrations",
      iconStyle: "bg-violet-50 text-violet-600",
    },
    {
      label: "Confirmed Registrations",
      value: stats.confirmedRegistrations,
      icon: CheckCircle2,
      description: "Successfully confirmed participants",
      iconStyle: "bg-green-50 text-green-600",
    },
    {
      label: "Upcoming Events",
      value: stats.upcomingEvents,
      icon: Clock3,
      description: "Events scheduled for today or later",
      iconStyle: "bg-rose-50 text-rose-600",
    },
  ];

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-8">
      {/* Dashboard heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            OVERVIEW
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>

          <p className="mt-2 text-slate-500">
            Welcome back, {organization?.organizationName}.
            Here's what's happening with your events.
          </p>
        </div>

        <Link
          to="/events/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Event
        </Link>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>

          <button
            onClick={() => window.location.reload()}
            className="font-semibold underline"
          >
            Reload page
          </button>
        </div>
      )}

      {/* Statistics cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.label}
                  </p>

                  <p className="mt-4 text-3xl font-bold text-slate-900">
                    {loading ? (
                      <span className="inline-block h-9 w-12 animate-pulse rounded bg-slate-100" />
                    ) : (
                      card.value.toLocaleString("en-IN")
                    )}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${card.iconStyle}`}>
                  <Icon size={22} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Event-wise registration performance */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Activity size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Event Registration Performance
            </h2>

            <p className="text-sm text-slate-500">
              Confirmed registrations for your events
            </p>
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="h-72 animate-pulse rounded-xl bg-slate-50" />
          ) : eventPerformance.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <ClipboardList size={36} className="text-slate-300" />
              <p className="mt-3 font-medium text-slate-700">
                No event data available
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Create an event to start viewing registration performance.
              </p>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={eventPerformance}
                  margin={{
                    top: 10,
                    right: 15,
                    left: 0,
                    bottom: 55,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="title"
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                    height={65}
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12 }}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="registrations"
                    name="Confirmed Registrations"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent registrations */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              Recent Registrations
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              The latest participant registrations across your events
            </p>
          </div>

          <Link
            to="/participants"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View all participants
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-12 animate-pulse rounded-lg bg-slate-50"
              />
            ))}
          </div>
        ) : recentRegistrations.length === 0 ? (
          <div className="p-10 text-center">
            <Users size={36} className="mx-auto text-slate-300" />

            <p className="mt-3 font-medium text-slate-700">
              No registrations yet
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Participant registrations will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">
                    Participant
                  </th>
                  <th className="px-6 py-4 font-semibold">
                    Event
                  </th>
                  <th className="px-6 py-4 font-semibold">
                    Ticket
                  </th>
                  <th className="px-6 py-4 font-semibold">
                    Registration Date
                  </th>
                  <th className="px-6 py-4 font-semibold">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recentRegistrations.map((registration) => (
                  <tr
                    key={registration._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-900">
                        {registration.participantName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {registration.participantEmail}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {registration.registrationId}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {registration.event?.title || "Event unavailable"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {registration.ticketCategory || "General"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {formatDate(registration.createdAt)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          registration.status === "confirmed"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {registration.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Workspace information */}
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <CalendarDays size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Your Event Workspace
              </h2>

              <p className="text-sm text-slate-500">
                Manage your events from one place.
              </p>
            </div>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-5">
              <p className="text-sm font-medium text-slate-600">
                Event Management
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Create events, customize landing pages and publish
                registration links.
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-5">
              <p className="text-sm font-medium text-slate-600">
                Participant Management
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                View registrations, search participants and export
                registration records.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <ArrowUpRight size={22} />
            </div>

            <h2 className="font-bold text-slate-900">
              Getting Started
            </h2>
          </div>

          <p className="mt-5 text-sm leading-6 text-slate-500">
            Your organization account is ready. Start by creating
            your events and configuring their registration details.
          </p>

          <Link
            to="/events"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Manage your events
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
