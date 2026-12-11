
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Save,
  Trash2,
  Ticket,
  ClipboardList,
} from "lucide-react";
import api from "../lib/api";

type FieldType =
  | "text"
  | "email"
  | "phone"
  | "number"
  | "textarea"
  | "select"
  | "checkbox"
  | "date";

interface RegistrationField {
  id: string;
  name: string;
  label: string;
  type: FieldType;
  required: boolean;
  options: string[];
  system?: boolean;
}

interface TicketCategory {
  id: string;
  name: string;
  description: string;
  capacity: number | null;
}

interface EventRecord {
  _id: string;
  title: string;
  formFields?: RegistrationField[];
  ticketCategories?: TicketCategory[];
  capacity?: number | null;
  registrationStart?: string | null;
  registrationEnd?: string | null;
}

const fieldTypes: { value: FieldType; label: string }[] = [
  { value: "text", label: "Short text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone number" },
  { value: "number", label: "Number" },
  { value: "textarea", label: "Long text" },
  { value: "select", label: "Dropdown" },
  { value: "checkbox", label: "Checkbox" },
  { value: "date", label: "Date" },
];

const defaultFields: RegistrationField[] = [
  {
    id: "participant-name",
    name: "participantName",
    label: "Full Name",
    type: "text",
    required: true,
    options: [],
    system: true,
  },
  {
    id: "participant-email",
    name: "participantEmail",
    label: "Email Address",
    type: "email",
    required: true,
    options: [],
    system: true,
  },
  {
    id: "participant-phone",
    name: "participantPhone",
    label: "Phone Number",
    type: "phone",
    required: false,
    options: [],
    system: true,
  },
];

const toDateTimeLocal = (value?: string | null) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
};

const createFieldName = (label: string) => {
  const cleaned = label
    .trim()
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .split(/\s+/)
    .filter(Boolean);

  if (!cleaned.length) return `customField${Date.now()}`;

  return (
    cleaned[0].toLowerCase() +
    cleaned
      .slice(1)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join("")
  );
};

const RegistrationBuilder = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [eventTitle, setEventTitle] = useState("");
  const [fields, setFields] = useState<RegistrationField[]>(defaultFields);
  const [tickets, setTickets] = useState<TicketCategory[]>([]);
  const [capacity, setCapacity] = useState("");
  const [registrationStart, setRegistrationStart] = useState("");
  const [registrationEnd, setRegistrationEnd] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

        const event = response.data.event;

        setEventTitle(event.title);
        setFields(
          event.formFields?.length
            ? event.formFields.map((field) => ({
                ...field,
                options: field.options || [],
              }))
            : defaultFields
        );
        setTickets(
          (event.ticketCategories || []).map((ticket) => ({
            ...ticket,
            id: ticket.id || `ticket-${Math.random().toString(36).slice(2)}`,
            capacity: ticket.capacity ?? null,
          }))
        );
        setCapacity(
          event.capacity !== null && event.capacity !== undefined
            ? String(event.capacity)
            : ""
        );
        setRegistrationStart(toDateTimeLocal(event.registrationStart));
        setRegistrationEnd(toDateTimeLocal(event.registrationEnd));
      } catch {
        setError("Unable to load registration settings.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const updateField = (
    fieldId: string,
    updates: Partial<RegistrationField>
  ) => {
    setFields((current) =>
      current.map((field) =>
        field.id === fieldId ? { ...field, ...updates } : field
      )
    );
    setSuccess("");
  };

  const addField = () => {
    const newField: RegistrationField = {
      id: `field-${Date.now()}`,
      name: `customField${fields.length + 1}`,
      label: "New question",
      type: "text",
      required: false,
      options: [],
    };

    setFields((current) => [...current, newField]);
    setSuccess("");
  };

  const removeField = (fieldId: string) => {
    setFields((current) => current.filter((field) => field.id !== fieldId));
    setSuccess("");
  };

  const updateFieldLabel = (fieldId: string, label: string) => {
    setFields((current) =>
      current.map((field) =>
        field.id === fieldId
          ? {
              ...field,
              label,
              name: field.system ? field.name : createFieldName(label),
            }
          : field
      )
    );
    setSuccess("");
  };

  const addTicket = () => {
    setTickets((current) => [
      ...current,
      {
        id: `ticket-${Date.now()}`,
        name: "",
        description: "",
        capacity: null,
      },
    ]);
    setSuccess("");
  };

  const updateTicket = (
    ticketId: string,
    updates: Partial<TicketCategory>
  ) => {
    setTickets((current) =>
      current.map((ticket) =>
        ticket.id === ticketId ? { ...ticket, ...updates } : ticket
      )
    );
    setSuccess("");
  };

  const removeTicket = (ticketId: string) => {
    setTickets((current) =>
      current.filter((ticket) => ticket.id !== ticketId)
    );
    setSuccess("");
  };

  const saveSettings = async () => {
    if (!id) return;

    setError("");
    setSuccess("");

    if (fields.some((field) => !field.label.trim())) {
      setError("Please enter a label for every registration field.");
      return;
    }

    if (
      fields.some(
        (field) =>
          field.type === "select" &&
          field.options.filter((option) => option.trim()).length === 0
      )
    ) {
      setError("Every dropdown field must have at least one option.");
      return;
    }

    if (tickets.some((ticket) => !ticket.name.trim())) {
      setError("Please enter a name for every ticket category.");
      return;
    }

    if (tickets.length === 0) {
      setError("Please add at least one free ticket category.");
      return;
    }

    if (
      capacity.trim() &&
      (!Number.isInteger(Number(capacity)) || Number(capacity) <= 0)
    ) {
      setError("Overall event capacity must be a positive whole number.");
      return;
    }

    if (
      tickets.some(
        (ticket) =>
          ticket.capacity !== null &&
          (!Number.isInteger(Number(ticket.capacity)) ||
            Number(ticket.capacity) <= 0)
      )
    ) {
      setError("Ticket category capacities must be positive whole numbers.");
      return;
    }

    if (
      registrationStart &&
      registrationEnd &&
      new Date(registrationEnd) <= new Date(registrationStart)
    ) {
      setError("Registration closing date must be after the opening date.");
      return;
    }

    setSaving(true);

    try {
      await api.put(`/events/${id}`, {
        formFields: fields.map((field) => ({
          ...field,
          options: field.type === "select" ? field.options : [],
        })),
        ticketCategories: tickets.map((ticket) => ({
          ...ticket,
          capacity:
            ticket.capacity === null || ticket.capacity === undefined
              ? null
              : Number(ticket.capacity),
        })),
        capacity: capacity.trim() ? Number(capacity) : null,
        registrationStart: registrationStart
          ? new Date(registrationStart).toISOString()
          : null,
        registrationEnd: registrationEnd
          ? new Date(registrationEnd).toISOString()
          : null,
      });

      setSuccess("Registration settings saved successfully.");
    } catch {
      setError("Unable to save registration settings. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-500">
        Loading registration settings...
      </div>
    );
  }

  return (
    <div className="space-y-7">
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
            REGISTRATION CONFIGURATION
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Registration Form Builder
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {eventTitle}
          </p>
        </div>

        <button
          onClick={saveSettings}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save settings"}
        </button>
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

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <ClipboardList size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Registration form fields
            </h2>
            <p className="text-sm text-slate-500">
              Choose what information participants must provide.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                  Field {index + 1}
                  {field.system ? " · Standard field" : ""}
                </span>

                {!field.system && (
                  <button
                    onClick={() => removeField(field.id)}
                    className="inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-700"
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Field label
                  </label>
                  <input
                    value={field.label}
                    onChange={(e) =>
                      updateFieldLabel(field.id, e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Field type
                  </label>
                  <select
                    value={field.type}
                    disabled={field.system}
                    onChange={(e) =>
                      updateField(field.id, {
                        type: e.target.value as FieldType,
                        options: [],
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 disabled:bg-slate-100"
                  >
                    {fieldTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {field.type === "select" && (
                <div className="mt-4">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Dropdown options
                  </label>
                  <textarea
                    rows={3}
                    value={field.options.join("\n")}
                    onChange={(e) =>
                      updateField(field.id, {
                        options: e.target.value.split("\n"),
                      })
                    }
                    placeholder={"Student\nProfessional\nOther"}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Enter one option per line.
                  </p>
                </div>
              )}

              <label className="mt-4 inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={field.required}
                  onChange={(e) =>
                    updateField(field.id, { required: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Required field
              </label>
            </div>
          ))}
        </div>

        <button
          onClick={addField}
          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-blue-200 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50"
        >
          <Plus size={17} />
          Add registration field
        </button>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
            <Ticket size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Free ticket categories
            </h2>
            <p className="text-sm text-slate-500">
              Create ticket types and set a capacity for each category.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {tickets.map((ticket, index) => (
            <div
              key={ticket.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-violet-600">
                  Ticket category {index + 1} · Free
                </span>
                <button
                  onClick={() => removeTicket(ticket.id)}
                  className="inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-700"
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Category name
                  </label>
                  <input
                    value={ticket.name}
                    onChange={(e) =>
                      updateTicket(ticket.id, { name: e.target.value })
                    }
                    placeholder="General Admission"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Category capacity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={ticket.capacity ?? ""}
                    onChange={(e) =>
                      updateTicket(ticket.id, {
                        capacity: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                    placeholder="Leave empty for unlimited"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={ticket.description}
                  onChange={(e) =>
                    updateTicket(ticket.id, { description: e.target.value })
                  }
                  placeholder="Describe who this ticket is suitable for."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>
            </div>
          ))}

          {tickets.length === 0 && (
            <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
              No ticket categories added. Add at least one category before
              saving.
            </p>
          )}
        </div>

        <button
          onClick={addTicket}
          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-violet-200 px-4 py-3 text-sm font-semibold text-violet-700 hover:bg-violet-50"
        >
          <Plus size={17} />
          Add ticket category
        </button>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Registration capacity and dates
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Control the total number of registrations and when registration is
          available.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Overall event capacity
            </label>
            <input
              type="number"
              min="1"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              placeholder="Leave empty for unlimited"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
            />
            <p className="mt-1 text-xs text-slate-500">
              Maximum number of confirmed registrations across all ticket
              categories.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Registration opens
            </label>
            <input
              type="datetime-local"
              value={registrationStart}
              onChange={(e) => setRegistrationStart(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Registration closes
            </label>
            <input
              type="datetime-local"
              value={registrationEnd}
              onChange={(e) => setRegistrationEnd(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          onClick={saveSettings}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save registration settings"}
        </button>
      </div>
    </div>
  );
};

export default RegistrationBuilder;
