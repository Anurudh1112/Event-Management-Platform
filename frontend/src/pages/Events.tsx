
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  Edit,
  ExternalLink,
  Globe,
  LayoutTemplate,
  MapPin,
  Plus,
  Search,
  Ticket,
  Trash2,
} from "lucide-react";
import api from "../lib/api";

interface EventRecord {
  _id: string;
  title: string;
  description?: string;
  bannerImage?: string;
  eventDate: string;
  startTime?: string;
  endTime?: string;
  venue?: string;
  published: boolean;
  slug: string;
}

interface EventsResponse {
  count: number;
  events: EventRecord[];
}

const Events = () => {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get<EventsResponse>("/events");
      setEvents(response.data.events);
      setError("");
    } catch {
      setError("Unable to load events. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const deleteEvent = async (eventId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/events/${eventId}`);
      setEvents((current) =>
        current.filter((event) => event._id !== eventId)
      );
    } catch {
      setError("Unable to delete this event.");
    }
  };

  const togglePublish = async (event: EventRecord) => {
    try {
      const response = await api.put<{ event: EventRecord }>(
        `/events/${event._id}`,
        { published: !event.published }
      );

      setEvents((current) =>
        current.map((item) =>
          item._id === event._id ? response.data.event : item
        )
      );

      setError("");
    } catch {
      setError("Unable to update the event publishing status.");
    }
  };

  const copyPublicUrl = async (slug: string) => {
    const publicUrl = `${window.location.origin}/events/${slug}`;

    try {
      await navigator.clipboard.writeText(publicUrl);
      window.alert("Public event URL copied.");
    } catch {
      window.alert(`Copy this event URL: ${publicUrl}`);
    }
  };

  const filteredEvents = events.filter((event) =>
    event.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            EVENT WORKSPACE
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            My Events
          </h1>
          <p className="mt-2 text-slate-500">
            Create, customize and manage your organization's events.
          </p>
        </div>

        <Link
          to="/events/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Event
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by title..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Loading events...
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <CalendarDays size={38} className="mx-auto text-slate-300" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            {search ? "No matching events" : "No events created yet"}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {search
              ? "Try searching with another event title."
              : "Create your first event to get started."}
          </p>
          {!search && (
            <Link
              to="/events/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={17} />
              Create your first event
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredEvents.map((event) => (
            <article
              key={event._id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              {event.bannerImage ? (
                <img
                  src={event.bannerImage}
                  alt={event.title}
                  className="h-48 w-full object-cover"
                />
              ) : (
                <div className="flex h-40 items-center justify-center bg-slate-100">
                  <CalendarDays size={40} className="text-slate-300" />
                </div>
              )}

              <div className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="text-xl font-bold text-slate-900">
                    {event.title}
                  </h2>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      event.published
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {event.published ? "Published" : "Draft"}
                  </span>
                </div>

                {event.description && (
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">
                    {event.description}
                  </p>
                )}

                <div className="mt-5 space-y-2 text-sm text-slate-500">
                  <p className="flex items-center gap-2">
                    <CalendarDays size={16} />
                    {new Date(event.eventDate).toLocaleDateString()}
                  </p>

                  {(event.startTime || event.endTime) && (
                    <p className="flex items-center gap-2">
                      <Clock3 size={16} />
                      {event.startTime || ""}
                      {event.endTime ? ` – ${event.endTime}` : ""}
                    </p>
                  )}

                  {event.venue && (
                    <p className="flex items-center gap-2">
                      <MapPin size={16} />
                      {event.venue}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
                  <Link
                    to={`/events/${event._id}/edit`}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Edit size={15} />
                    Edit
                  </Link>

                  <Link
                    to={`/events/${event._id}/builder`}
                    className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    <LayoutTemplate size={15} />
                    Customize Page
                  </Link>

                  <Link
                    to={`/events/${event._id}/registration`}
                    className="inline-flex items-center gap-2 rounded-lg border border-violet-200 px-3 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-50"
                  >
                    <Ticket size={15} />
                    Registration Setup
                  </Link>

                  <button
                    onClick={() => togglePublish(event)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Globe size={15} />
                    {event.published ? "Unpublish" : "Publish"}
                  </button>

                  {event.published && (
                    <button
                      onClick={() => copyPublicUrl(event.slug)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <ExternalLink size={15} />
                      Copy URL
                    </button>
                  )}

                  <button
                    onClick={() => deleteEvent(event._id)}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Events;
