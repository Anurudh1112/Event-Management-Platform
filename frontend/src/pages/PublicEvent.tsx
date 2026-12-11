import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useParams } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Ticket,
} from "lucide-react";
import api from "../lib/api";

interface RegistrationField {
  id: string;
  name: string;
  label: string;
  type: string;
  required: boolean;
  options?: string[];
  system?: boolean;
}

interface TicketCategory {
  id: string;
  name: string;
  description?: string;
  capacity?: number | null;
}

interface LandingSection {
  id?: string;
  title: string;
  content?: string;
}

interface EventData {
  _id: string;
  title: string;
  description?: string;
  bannerImage?: string;
  eventDate: string;
  startTime?: string;
  endTime?: string;
  venue?: string;
  slug: string;
  landingPage?: {
    headline?: string;
    subheadline?: string;
    description?: string;
    highlights?: string[] | string;
    primaryColor?: string;
    backgroundColor?: string;
    sections?: LandingSection[];
  };
  formFields?: RegistrationField[];
  ticketCategories?: TicketCategory[];
  registrationStart?: string | null;
  registrationEnd?: string | null;
  capacity?: number | null;
}

interface RegistrationResult {
  registrationId: string;
  participantName: string;
  participantEmail: string;
  ticketCategory: string;
  eventTitle: string;
}

const defaultFields: RegistrationField[] = [
  {
    id: "participant-name",
    name: "participantName",
    label: "Full Name",
    type: "text",
    required: true,
    system: true,
  },
  {
    id: "participant-email",
    name: "participantEmail",
    label: "Email Address",
    type: "email",
    required: true,
    system: true,
  },
  {
    id: "participant-phone",
    name: "participantPhone",
    label: "Phone Number",
    type: "phone",
    required: false,
    system: true,
  },
];

function formatDate(date: string) {
  if (!date) return "Date to be announced";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function PublicEvent() {
  const { slug } = useParams<{ slug: string }>();

  const [event, setEvent] = useState<EventData | null>(null);
  const [formData, setFormData] = useState<Record<string, string | boolean>>({});
  const [ticketCategory, setTicketCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<RegistrationResult | null>(null);
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/public/events/${slug}`);
        const fetchedEvent: EventData = response.data.event;

        setEvent(fetchedEvent);

        const configuredFields =
          fetchedEvent.formFields && fetchedEvent.formFields.length > 0
            ? fetchedEvent.formFields
            : defaultFields;

        const initialValues: Record<string, string | boolean> = {};

        configuredFields.forEach((field) => {
          initialValues[field.name] =
            field.type === "checkbox" ? false : "";
        });

        setFormData(initialValues);

        if (fetchedEvent.ticketCategories?.length) {
          setTicketCategory(fetchedEvent.ticketCategories[0].id || fetchedEvent.ticketCategories[0].name);
        }
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Unable to load this event."
        );
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchEvent();
  }, [slug]);

  const fields =
    event?.formFields && event.formFields.length > 0
      ? event.formFields
      : defaultFields;

  const updateField = (
    name: string,
    value: string | boolean
  ) => {
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!event || !slug) return;

    setError("");
    setSubmitting(true);

    try {
      const response = await api.post(
        `/public/events/${slug}/register`,
        {
          formData,
          ticketCategory,
        }
      );

      setSuccess(response.data.registration);
      setEmailSent(response.data.emailSent);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const primaryColor =
    event?.landingPage?.primaryColor || "#4f46e5";

  const backgroundColor =
    event?.landingPage?.backgroundColor || "#f8fafc";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-600">Loading event...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            Event unavailable
          </h1>
          <p className="mt-2 text-slate-600">
            {error || "This event could not be found."}
          </p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
        <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <CheckCircle2
            className="mx-auto text-green-600"
            size={56}
          />

          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Registration successful!
          </h1>

          <p className="mt-2 text-slate-600">
            Thank you, {success.participantName}. Your registration for{" "}
            <strong>{success.eventTitle}</strong> is confirmed.
          </p>

          <div className="mt-6 rounded-xl bg-slate-50 p-5 text-left">
            <p className="text-sm text-slate-500">
              Your registration ID
            </p>
            <p className="mt-1 break-all text-xl font-bold text-slate-900">
              {success.registrationId}
            </p>

            <p className="mt-4 text-sm text-slate-500">
              Email address
            </p>
            <p className="mt-1 font-medium text-slate-800">
              {success.participantEmail}
            </p>

            {success.ticketCategory && (
              <>
                <p className="mt-4 text-sm text-slate-500">
                  Ticket category
                </p>
                <p className="mt-1 font-medium text-slate-800">
                  {success.ticketCategory}
                </p>
              </>
            )}
          </div>

          <p className="mt-5 text-sm text-slate-500">
            {emailSent
              ? "A confirmation email has been sent to your email address."
              : "Your registration is saved. Email confirmation is currently unavailable."}
          </p>
        </div>
      </div>
    );
  }

  const highlights = Array.isArray(event.landingPage?.highlights)
    ? event.landingPage.highlights
    : typeof event.landingPage?.highlights === "string"
      ? event.landingPage.highlights.split("\n").filter(Boolean)
      : [];

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor }}
    >
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <p className="text-lg font-bold text-slate-900">
            Event Registration
          </p>
          <span className="text-sm text-slate-500">
            Public Event Page
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 md:py-12">
        {event.bannerImage && (
          <div className="mb-8 h-64 overflow-hidden rounded-2xl bg-slate-200 md:h-96">
            <img
              src={event.bannerImage}
              alt={event.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <section className="mb-10">
          <p
            className="mb-3 text-sm font-semibold uppercase tracking-wider"
            style={{ color: primaryColor }}
          >
            You're invited
          </p>

          <h1 className="max-w-4xl text-3xl font-bold tracking-tight text-slate-900 md:text-5xl">
            {event.landingPage?.headline || event.title}
          </h1>

          {(event.landingPage?.subheadline || event.description) && (
            <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
              {event.landingPage?.subheadline || event.description}
            </p>
          )}
        </section>

        <section className="mb-10 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-start gap-3">
            <CalendarDays
              className="mt-1 shrink-0"
              style={{ color: primaryColor }}
            />
            <div>
              <p className="text-sm text-slate-500">Event date</p>
              <p className="mt-1 font-semibold text-slate-900">
                {formatDate(event.eventDate)}
              </p>
            </div>
          </div>

          {(event.startTime || event.endTime) && (
            <div className="flex items-start gap-3">
              <Clock3
                className="mt-1 shrink-0"
                style={{ color: primaryColor }}
              />
              <div>
                <p className="text-sm text-slate-500">Event time</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {[event.startTime, event.endTime].filter(Boolean).join(" – ")}
                </p>
              </div>
            </div>
          )}

          {event.venue && (
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-1 shrink-0"
                style={{ color: primaryColor }}
              />
              <div>
                <p className="text-sm text-slate-500">Venue</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {event.venue}
                </p>
              </div>
            </div>
          )}
        </section>

        {(event.landingPage?.description || highlights.length > 0) && (
          <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <h2 className="text-2xl font-bold text-slate-900">
              About this event
            </h2>

            {event.landingPage?.description && (
              <p className="mt-4 whitespace-pre-line leading-7 text-slate-600">
                {event.landingPage.description}
              </p>
            )}

            {highlights.length > 0 && (
              <ul className="mt-5 space-y-2">
                {highlights.map((highlight, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-slate-700"
                  >
                    <CheckCircle2
                      size={18}
                      className="mt-1 shrink-0"
                      style={{ color: primaryColor }}
                    />
                    {highlight}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {event.landingPage?.sections?.map((section, index) => (
          <section
            key={section.id || index}
            className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-8"
          >
            <h2 className="text-xl font-bold text-slate-900">
              {section.title}
            </h2>
            {section.content && (
              <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">
                {section.content}
              </p>
            )}
          </section>
        ))}

        <section
          id="registration"
          className="mx-auto mt-12 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"
        >
          <div className="mb-7">
            <p
              className="text-sm font-semibold uppercase tracking-wider"
              style={{ color: primaryColor }}
            >
              Join the event
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Participant Registration
            </h2>
            <p className="mt-2 text-slate-600">
              Complete the form below to reserve your place.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {event.ticketCategories && event.ticketCategories.length > 0 && (
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Ticket size={17} />
                  Ticket Category *
                </label>

                <div className="space-y-3">
                  {event.ticketCategories.map((category) => (
                    <label
                      key={category.id || category.name}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                        ticketCategory === (category.id || category.name)
                          ? "border-indigo-500 bg-indigo-50"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="ticketCategory"
                        value={category.id || category.name}
                        checked={
                          ticketCategory === (category.id || category.name)
                        }
                        onChange={(e) => setTicketCategory(e.target.value)}
                        className="mt-1"
                        required
                      />

                      <span>
                        <span className="block font-semibold text-slate-900">
                          {category.name}
                        </span>
                        {category.description && (
                          <span className="mt-1 block text-sm text-slate-500">
                            {category.description}
                          </span>
                        )}
                        <span className="mt-1 block text-sm font-medium text-green-700">
                          Free
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {fields.map((field) => (
              <div key={field.id || field.name}>
                <label
                  htmlFor={field.name}
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  {field.label}
                  {field.required && (
                    <span className="ml-1 text-red-500">*</span>
                  )}
                </label>

                {field.type === "textarea" ? (
                  <textarea
                    id={field.name}
                    required={field.required}
                    value={String(formData[field.name] ?? "")}
                    onChange={(e) =>
                      updateField(field.name, e.target.value)
                    }
                    rows={4}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                ) : field.type === "select" ? (
                  <select
                    id={field.name}
                    required={field.required}
                    value={String(formData[field.name] ?? "")}
                    onChange={(e) =>
                      updateField(field.name, e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="">Select an option</option>
                    {(field.options || []).map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : field.type === "checkbox" ? (
                  <label className="flex items-center gap-3 text-sm text-slate-700">
                    <input
                      id={field.name}
                      type="checkbox"
                      required={field.required}
                      checked={Boolean(formData[field.name])}
                      onChange={(e) =>
                        updateField(field.name, e.target.checked)
                      }
                      className="h-4 w-4 rounded"
                    />
                    {field.label}
                  </label>
                ) : (
                  <input
                    id={field.name}
                    type={
                      field.type === "phone"
                        ? "tel"
                        : ["text", "email", "number", "date"].includes(field.type)
                          ? field.type
                          : "text"
                    }
                    required={field.required}
                    value={String(formData[field.name] ?? "")}
                    onChange={(e) =>
                      updateField(field.name, e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg px-5 py-3.5 font-semibold text-white transition disabled:opacity-60"
              style={{ backgroundColor: primaryColor }}
            >
              {submitting ? "Submitting registration..." : "Register for Free"}
            </button>

            <p className="text-center text-xs text-slate-500">
              Your registration details will be shared with the event organizer.
            </p>
          </form>
        </section>
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        Event Registration Platform
      </footer>
    </div>
  );
}

export default PublicEvent;