
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  ImagePlus,
  Upload,
  LoaderCircle,
  Save,
} from "lucide-react";
import axios from "axios";
import api from "../lib/api";

interface EventFormData {
  title: string;
  description: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  bannerImage: string;
}

const initialForm: EventFormData = {
  title: "",
  description: "",
  eventDate: "",
  startTime: "",
  endTime: "",
  venue: "",
  bannerImage: "",
};

const EventForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState<EventFormData>(initialForm);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`);
        const event = response.data.event;

        setForm({
          title: event.title || "",
          description: event.description || "",
          eventDate: event.eventDate
            ? String(event.eventDate).slice(0, 10)
            : "",
          startTime: event.startTime || "",
          endTime: event.endTime || "",
          venue: event.venue || "",
          bannerImage: event.bannerImage || "",
        });
      } catch {
        setError("Unable to load this event. It may not exist.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    const imageData = new FormData();
    imageData.append("image", file);

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const response = await api.post("/uploads/banner", imageData);

      setForm((previous) => ({
        ...previous,
        bannerImage: response.data.imageUrl,
      }));

      setSuccess("Banner image uploaded successfully.");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Unable to upload banner image."
        );
      } else {
        setError("Unable to upload banner image.");
      }
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (form.endTime && form.startTime && form.endTime <= form.startTime) {
      setError("Event end time must be later than start time.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        eventDate: form.eventDate,
        startTime: form.startTime,
        endTime: form.endTime,
        venue: form.venue.trim(),
        bannerImage: form.bannerImage.trim(),
      };

      if (isEditing) {
        await api.put(`/events/${id}`, payload);
      } else {
        await api.post("/events", payload);
      }

      navigate("/events", {
        state: {
          message: isEditing
            ? "Event updated successfully."
            : "Event created successfully.",
        },
      });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Unable to save event.");
      } else {
        setError("Something went wrong while saving the event.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-500">
        Loading event details...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to events
      </Link>

      <div>
        <p className="text-sm font-semibold text-blue-600">
          EVENT MANAGEMENT
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          {isEditing ? "Edit Event" : "Create New Event"}
        </h1>
        <p className="mt-2 text-slate-500">
          Enter your event details and save them to your organization workspace.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              Basic Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Give your event a title and description.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Event title <span className="text-red-500">*</span>
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                maxLength={120}
                placeholder="e.g. Annual Technology Conference 2026"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Event description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={5}
                placeholder="Describe your event, its purpose and what participants can expect..."
                className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              Date and Time
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Set when your event will take place.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                <CalendarDays size={16} />
                Event date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="eventDate"
                value={form.eventDate}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                <MapPin size={16} />
                Venue
              </label>
              <input
                name="venue"
                value={form.venue}
                onChange={handleChange}
                placeholder="Event location"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                <Clock size={16} />
                Start time
              </label>
              <input
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                <Clock size={16} />
                End time
              </label>
              <input
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              Event Banner
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload an image for your event or provide an image URL.
              Maximum upload size: 5 MB.
            </p>
          </div>

          {form.bannerImage && (
            <div className="mb-5 overflow-hidden rounded-xl border border-slate-200">
              <img
                src={form.bannerImage}
                alt="Event banner preview"
                className="h-52 w-full object-cover"
              />
            </div>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              {uploading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Upload size={18} />
              )}
              {uploading ? "Uploading..." : "Upload image"}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            <span className="text-sm text-slate-400">OR</span>

            <div className="flex-1">
              <input
                name="bannerImage"
                type="url"
                value={form.bannerImage}
                onChange={handleChange}
                placeholder="https://example.com/banner.jpg"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>

          {!form.bannerImage && (
            <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              <ImagePlus size={20} />
              No banner image selected.
            </div>
          )}
        </section>

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            to="/events"
            className="rounded-xl border border-slate-200 px-6 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Save size={18} />
            {saving
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Event"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EventForm;
