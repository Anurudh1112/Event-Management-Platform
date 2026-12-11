import { useEffect, useState } from "react";
import {
  Download,
  Search,
  Users,
  RefreshCw,
} from "lucide-react";
import api from "../lib/api";

interface EventItem {
  _id: string;
  title: string;
}

interface Registration {
  _id: string;
  registrationId: string;
  participantName: string;
  participantEmail: string;
  participantPhone?: string;
  ticketCategory?: string;
  status: "confirmed" | "cancelled";
  createdAt: string;
  event?: {
    _id: string;
    title: string;
    eventDate?: string;
  };
}

function Participants() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [search, setSearch] = useState("");
  const [eventId, setEventId] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events");
      setEvents(response.data.events || []);
    } catch (err) {
      console.error("Failed to fetch events:", err);
    }
  };

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/registrations", {
        params: {
          search: search.trim(),
          eventId,
          status,
        },
      });

      setRegistrations(response.data.registrations || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to load participant registrations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    fetchRegistrations();
  }, [search, eventId, status]);

  const exportCSV = async () => {
    try {
      setExporting(true);
      setError("");

      const response = await api.get("/registrations/export/csv", {
        params: {
          search: search.trim(),
          eventId,
          status,
        },
        responseType: "blob",
      });

      const blob = new Blob([response.data], {
        type: "text/csv;charset=utf-8;",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "event-participants.csv";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to export participant data."
      );
    } finally {
      setExporting(false);
    }
  };

  const formatDate = (date: string) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Participants
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage registrations for your events.
          </p>
        </div>

        <button
          onClick={exportCSV}
          disabled={exporting || registrations.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download size={17} />
          {exporting ? "Exporting..." : "Export CSV"}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Total registrations shown
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {registrations.length}
              </p>
            </div>
            <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Confirmed registrations shown
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {registrations.filter((item) => item.status === "confirmed").length}
              </p>
            </div>
            <div className="rounded-lg bg-green-50 p-3 text-green-600">
              <Users size={23} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email or ID..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
          >
            <option value="">All events</option>
            {events.map((event) => (
              <option key={event._id} value={event._id}>
                {event.title}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
          >
            <option value="">All statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={fetchRegistrations}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-900">
            Registration Records
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading participants...
          </div>
        ) : registrations.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="mx-auto text-slate-300" size={36} />
            <p className="mt-3 font-medium text-slate-800">
              No participants found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Registrations will appear here when visitors register for your events.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Participant</th>
                  <th className="px-5 py-3">Registration ID</th>
                  <th className="px-5 py-3">Event</th>
                  <th className="px-5 py-3">Ticket</th>
                  <th className="px-5 py-3">Registered On</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {registrations.map((registration) => (
                  <tr
                    key={registration._id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {registration.participantName}
                      </p>
                      <p className="mt-1 text-slate-500">
                        {registration.participantEmail}
                      </p>
                      {registration.participantPhone && (
                        <p className="mt-1 text-xs text-slate-400">
                          {registration.participantPhone}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-700">
                      {registration.registrationId}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {registration.event?.title || "Event unavailable"}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {registration.ticketCategory || "-"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(registration.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                          registration.status === "confirmed"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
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
    </div>
  );
}

export default Participants;