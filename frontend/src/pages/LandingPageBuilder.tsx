
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import api from "../lib/api";

type SectionType =
  | "about"
  | "schedule"
  | "speakers"
  | "sponsors"
  | "venue"
  | "faqs"
  | "contact";

interface LandingSection {
  id: string;
  type: SectionType;
  title: string;
  content: string;
}

interface LandingPageData {
  headline: string;
  subheadline: string;
  description: string;
  highlights: string[];
  primaryColor: string;
  backgroundColor: string;
  sections: LandingSection[];
}

interface EventRecord {
  _id: string;
  title: string;
  description?: string;
  eventDate: string;
  startTime?: string;
  endTime?: string;
  venue?: string;
  bannerImage?: string;
  landingPage?: Partial<LandingPageData>;
}

const sectionOptions: { type: SectionType; label: string }[] = [
  { type: "about", label: "About" },
  { type: "schedule", label: "Schedule" },
  { type: "speakers", label: "Speakers" },
  { type: "sponsors", label: "Sponsors" },
  { type: "venue", label: "Venue" },
  { type: "faqs", label: "FAQs" },
  { type: "contact", label: "Contact" },
];

const defaultContent: Record<SectionType, string> = {
  about: "Tell visitors what this event is about.",
  schedule: "Add the event agenda, session timings and activities.",
  speakers: "Introduce your speakers and their backgrounds.",
  sponsors: "Add information about your event sponsors.",
  venue: "Share the event venue, address and directions.",
  faqs: "Add answers to common questions from participants.",
  contact: "Add contact details for event-related questions.",
};

const createDefaultLandingPage = (
  event: EventRecord
): LandingPageData => ({
  headline: event.title,
  subheadline: "Join us for an exciting event.",
  description: event.description || "",
  highlights: [],
  primaryColor: "#2563eb",
  backgroundColor: "#ffffff",
  sections: [
    {
      id: "about",
      type: "about",
      title: "About the Event",
      content: defaultContent.about,
    },
  ],
});

const LandingPageBuilder = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [event, setEvent] = useState<EventRecord | null>(null);
  const [page, setPage] = useState<LandingPageData | null>(null);
  const [highlightInput, setHighlightInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        if (!id) {
          setError("Event ID is missing.");
          return;
        }

        const response = await api.get<{ event: EventRecord }>(
          `/events/${id}`
        );

        const eventData = response.data.event;
        setEvent(eventData);

        const savedPage = eventData.landingPage || {};
        const defaults = createDefaultLandingPage(eventData);

        setPage({
          ...defaults,
          ...savedPage,
          highlights: savedPage.highlights || [],
          sections: savedPage.sections || defaults.sections,
          primaryColor: savedPage.primaryColor || defaults.primaryColor,
          backgroundColor:
            savedPage.backgroundColor || defaults.backgroundColor,
        });
      } catch {
        setError("Unable to load this event. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const updatePage = (field: keyof LandingPageData, value: unknown) => {
    setPage((current) =>
      current ? { ...current, [field]: value } : current
    );
    setSuccess("");
  };

  const updateSection = (
    sectionId: string,
    field: "title" | "content",
    value: string
  ) => {
    setPage((current) => {
      if (!current) return current;

      return {
        ...current,
        sections: current.sections.map((section) =>
          section.id === sectionId
            ? { ...section, [field]: value }
            : section
        ),
      };
    });

    setSuccess("");
  };

  const addSection = (type: SectionType) => {
    if (!page) return;

    const newSection: LandingSection = {
      id: `${type}-${Date.now()}`,
      type,
      title: sectionOptions.find((option) => option.type === type)?.label || type,
      content: defaultContent[type],
    };

    updatePage("sections", [...page.sections, newSection]);
  };

  const removeSection = (sectionId: string) => {
    if (!page) return;

    updatePage(
      "sections",
      page.sections.filter((section) => section.id !== sectionId)
    );
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    if (!page) return;

    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= page.sections.length) return;

    const updatedSections = [...page.sections];
    [updatedSections[index], updatedSections[newIndex]] = [
      updatedSections[newIndex],
      updatedSections[index],
    ];

    updatePage("sections", updatedSections);
  };

  const addHighlight = () => {
    const value = highlightInput.trim();

    if (!value || !page) return;

    updatePage("highlights", [...page.highlights, value]);
    setHighlightInput("");
  };

  const removeHighlight = (index: number) => {
    if (!page) return;

    updatePage(
      "highlights",
      page.highlights.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  const saveLandingPage = async () => {
    if (!id || !page) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await api.put(`/events/${id}`, {
        landingPage: page,
      });

      setSuccess("Landing page saved successfully.");
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data
          ? String(err.response.data.message)
          : "Unable to save the landing page. Please try again.";

      setError(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-500">
        Loading landing page builder...
      </div>
    );
  }

  if (!page || !event) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        {error || "Event could not be loaded."}
        <button
          onClick={() => navigate("/events")}
          className="mt-4 block font-semibold underline"
        >
          Back to events
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            onClick={() => navigate("/events")}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to events
          </button>

          <p className="text-sm font-medium text-blue-600">
            EVENT CUSTOMIZATION
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Landing Page Builder
          </h1>

          <p className="mt-1 text-sm text-slate-500">{event.title}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setPreview((current) => !current)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {preview ? <EyeOff size={17} /> : <Eye size={17} />}
            {preview ? "Edit page" : "Preview"}
          </button>

          <button
            onClick={saveLandingPage}
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save landing page"}
          </button>
        </div>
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

      {preview ? (
        <div
          className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm"
          style={{ backgroundColor: page.backgroundColor }}
        >
          <div
            className="px-6 py-16 text-center text-white sm:px-12"
            style={{ backgroundColor: page.primaryColor }}
          >
            {event.bannerImage && (
              <img
                src={event.bannerImage}
                alt={event.title}
                className="mx-auto mb-8 max-h-72 w-full max-w-4xl rounded-2xl object-cover"
              />
            )}

            <p className="text-sm font-semibold uppercase tracking-widest text-white/80">
              {event.title}
            </p>

            <h2 className="mx-auto mt-4 max-w-3xl text-3xl font-bold sm:text-5xl">
              {page.headline || event.title}
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-lg text-white/90">
              {page.subheadline}
            </p>

            <p className="mt-6 text-sm text-white/80">
              {new Date(event.eventDate).toLocaleDateString()}
              {event.startTime ? ` · ${event.startTime}` : ""}
              {event.venue ? ` · ${event.venue}` : ""}
            </p>
          </div>

          <div className="mx-auto max-w-5xl space-y-12 px-6 py-12">
            {page.description && (
              <section>
                <h3 className="text-2xl font-bold text-slate-900">
                  Welcome
                </h3>
                <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-600">
                  {page.description}
                </p>
              </section>
            )}

            {page.highlights.length > 0 && (
              <section>
                <h3 className="text-2xl font-bold text-slate-900">
                  Event Highlights
                </h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {page.highlights.map((highlight, index) => (
                    <div
                      key={`${highlight}-${index}`}
                      className="rounded-xl border border-slate-200 p-4 text-slate-700"
                    >
                      {highlight}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {page.sections.map((section) => (
              <section key={section.id} className="border-t border-slate-200 pt-8">
                <h3
                  className="text-2xl font-bold"
                  style={{ color: page.primaryColor }}
                >
                  {section.title}
                </h3>
                <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-600">
                  {section.content}
                </p>
              </section>
            ))}
          </div>

          <div className="border-t border-slate-200 px-6 py-6 text-center text-sm text-slate-500">
            Event page preview
          </div>
        </div>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Main event content
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Customize the main information visitors see first.
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Main heading
                  </label>
                  <input
                    value={page.headline}
                    onChange={(e) => updatePage("headline", e.target.value)}
                    placeholder="Enter your event heading"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Subheading
                  </label>
                  <input
                    value={page.subheadline}
                    onChange={(e) => updatePage("subheadline", e.target.value)}
                    placeholder="A short introduction to your event"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Event description
                  </label>
                  <textarea
                    rows={5}
                    value={page.description}
                    onChange={(e) => updatePage("description", e.target.value)}
                    placeholder="Describe your event..."
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Event highlights
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Add short points to highlight what visitors can expect.
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <input
                  value={highlightInput}
                  onChange={(e) => setHighlightInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addHighlight();
                    }
                  }}
                  placeholder="For example: Networking opportunities"
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                />

                <button
                  onClick={addHighlight}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700"
                >
                  <Plus size={17} />
                  Add highlight
                </button>
              </div>

              <div className="mt-4 space-y-2">
                {page.highlights.map((highlight, index) => (
                  <div
                    key={`${highlight}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3"
                  >
                    <span className="text-sm text-slate-700">{highlight}</span>
                    <button
                      onClick={() => removeHighlight(index)}
                      aria-label="Remove highlight"
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Landing page sections
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add sections, edit their content and change their order.
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {sectionOptions.map((option) => (
                  <button
                    key={option.type}
                    onClick={() => addSection(option.type)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <Plus size={15} />
                    {option.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 space-y-4">
                {page.sections.length === 0 && (
                  <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
                    No sections added yet. Choose a section above to get started.
                  </p>
                )}

                {page.sections.map((section, index) => (
                  <div
                    key={section.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                        {section.type}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => moveSection(index, -1)}
                          disabled={index === 0}
                          aria-label="Move section up"
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ArrowUp size={17} />
                        </button>

                        <button
                          onClick={() => moveSection(index, 1)}
                          disabled={index === page.sections.length - 1}
                          aria-label="Move section down"
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ArrowDown size={17} />
                        </button>

                        <button
                          onClick={() => removeSection(section.id)}
                          aria-label="Delete section"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <input
                        value={section.title}
                        onChange={(e) =>
                          updateSection(section.id, "title", e.target.value)
                        }
                        placeholder="Section heading"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-blue-500"
                      />

                      <textarea
                        rows={4}
                        value={section.content}
                        onChange={(e) =>
                          updateSection(section.id, "content", e.target.value)
                        }
                        placeholder="Write the section content..."
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Appearance
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Choose the colors for your event page.
              </p>

              <div className="mt-5 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Primary color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={page.primaryColor}
                      onChange={(e) =>
                        updatePage("primaryColor", e.target.value)
                      }
                      className="h-11 w-14 cursor-pointer rounded-lg border border-slate-200"
                    />
                    <span className="text-sm text-slate-500">
                      {page.primaryColor}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Page background
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={page.backgroundColor}
                      onChange={(e) =>
                        updatePage("backgroundColor", e.target.value)
                      }
                      className="h-11 w-14 cursor-pointer rounded-lg border border-slate-200"
                    />
                    <span className="text-sm text-slate-500">
                      {page.backgroundColor}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
              <h2 className="font-bold text-blue-900">Preview your page</h2>
              <p className="mt-2 text-sm leading-6 text-blue-800">
                Preview your heading, event details, highlights, sections and
                colors before saving your changes.
              </p>
              <button
                onClick={() => setPreview(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Eye size={17} />
                Open preview
              </button>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-bold text-slate-900">Event information</h2>
              <p className="mt-3 text-sm text-slate-600">
                <span className="font-semibold">Date:</span>{" "}
                {new Date(event.eventDate).toLocaleDateString()}
              </p>
              {event.startTime && (
                <p className="mt-2 text-sm text-slate-600">
                  <span className="font-semibold">Time:</span>{" "}
                  {event.startTime}
                  {event.endTime ? ` – ${event.endTime}` : ""}
                </p>
              )}
              {event.venue && (
                <p className="mt-2 text-sm text-slate-600">
                  <span className="font-semibold">Venue:</span> {event.venue}
                </p>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPageBuilder;
