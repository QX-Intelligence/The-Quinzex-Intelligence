import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sendContactEmail } from "../services/emailService";

const SERVICES = [
    "Software Engineering",
    "Data & ML",
    "Web & 3D",
    "Product Systems",
    "Advisory"
];

const BUDGETS = ["< $5k", "$5k–$15k", "$15k–$50k", "$50k+", "Custom"];

const ArrowRightIcon = () => (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
        <path
            d="M3 8h10M9 4l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

const MontfortContact = () => {
    const [form, setForm] = useState({
        name: "",
        email: "",
        budget: "",
        message: ""
    });
    const [service, setService] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [status, setStatus] = useState("idle"); // idle | sending | done | error
    const [errorMessage, setErrorMessage] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((p) => ({ ...p, [name]: value }));
        if (fieldErrors[name]) {
            setFieldErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const validateForm = () => {
        const nextErrors = {};
        if (!form.name.trim()) nextErrors.name = "Please enter your name.";
        if (!form.email.trim()) {
            nextErrors.email = "Please enter your work email.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            nextErrors.email = "Please enter a valid email address.";
        }
        if (!form.message.trim()) nextErrors.message = "Please add a brief project overview.";
        return nextErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const nextErrors = validateForm();
        if (Object.keys(nextErrors).length > 0) {
            setFieldErrors(nextErrors);
            return;
        }
        setFieldErrors({});
        setStatus("sending");
        setErrorMessage("");

        try {
            await sendContactEmail({
                name: form.name.trim(),
                email: form.email.trim(),
                service: service || "General Inquiry",
                budget: form.budget || "Not specified",
                message: form.message.trim()
            });
            setStatus("done");
        } catch (err) {
            console.error("Submission failed:", err);
            setErrorMessage(
                err?.text ||
                err?.message ||
                "Failed to dispatch inquiry. Please check your connection or contact us directly."
            );
            setStatus("error");
        }
    };

    return (
        <section id="form" className="montfort-contact-section">
                <div className="montfort-contact-shell">
                    {/* ── Left Column: Editorial Brief & Direct Access ── */}
                    <aside className="montfort-contact-aside">
                        <div className="montfort-aside-top">
                            <div className="montfort-aside-eyebrow">
                                <span className="montfort-aside-line" aria-hidden="true" />
                                <span>Client Inquiries</span>
                            </div>
                            <h2 className="montfort-contact-heading">
                                Start a Conversation
                            </h2>
                            <p className="montfort-contact-sub">
                                Share your architecture requirements, product roadmap, or engineering challenge. We respond within one business day.
                            </p>
                        </div>

                        <div className="montfort-contact-channels">
                            <div className="montfort-channel-row">
                                <span className="montfort-channel-key">Direct Desk</span>
                                <a href="mailto:quinzex.intel@gmail.com" className="montfort-channel-val montfort-channel-link">
                                    quinzex.intel@gmail.com
                                </a>
                            </div>
                            <div className="montfort-channel-row">
                                <span className="montfort-channel-key">Response SLA</span>
                                <span className="montfort-channel-val">Within 1 Business Day</span>
                            </div>
                            <div className="montfort-channel-row montfort-channel-row--hide-mobile">
                                <span className="montfort-channel-key">Engagements</span>
                                <span className="montfort-channel-val">Architecture &bull; Retainer &bull; Venture</span>
                            </div>
                        </div>

                            <div className="montfort-aside-footer">
                                <a
                                    href="https://cal.com/quinzex/discovery"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="montfort-aside-cal-btn"
                                >
                                    <span>Schedule Briefing</span>
                                    <span className="montfort-aside-cal-orb" aria-hidden="true">
                                        <ArrowRightIcon />
                                    </span>
                                </a>
                            </div>
                    </aside>

                    {/* ── Right Column: Architectural Project Dossier ── */}
                    <div className="montfort-contact-main">
                        <AnimatePresence mode="wait">
                            {status === "done" ? (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, y: 16 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="montfort-contact-success"
                                >
                                        <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                                            <circle cx="24" cy="24" r="23" stroke="#0f3554" strokeWidth="1.5" />
                                            <path d="M14 24l7 7 13-14" stroke="#0f3554" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        <h3 className="montfort-contact-success-title">Message Delivered</h3>
                                        <p className="montfort-contact-success-sub">
                                            Thank you{form.name ? `, ${form.name.split(" ")[0]}` : ""}. Your inquiry has been dispatched to our engineering team. We will reply to {form.email || "your email"} within one business day.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setForm({ name: "", email: "", budget: "", message: "" });
                                                setService("");
                                                setFieldErrors({});
                                                setStatus("idle");
                                            }}
                                            className="montfort-aside-cal-btn"
                                        >
                                            <span>New Inquiry</span>
                                            <span className="montfort-aside-cal-orb" aria-hidden="true">
                                                <ArrowRightIcon />
                                            </span>
                                        </button>
                                </motion.div>
                            ) : (
                                <motion.form
                                    key="form"
                                    noValidate
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="montfort-contact-form"
                                    onSubmit={handleSubmit}
                                >
                                            {/* 01 / Contact Identity */}
                                            <div className="montfort-form-section">
                                                <div className="montfort-section-index">01 / Contact Details</div>
                                                <div className="montfort-form-row">
                                                    <div className={`montfort-form-field ${fieldErrors.name ? "has-error" : ""}`}>
                                                        <label className="montfort-form-label" htmlFor="cf-name">
                                                            Full Name <span className="montfort-req">*</span>
                                                        </label>
                                                        <input
                                                            id="cf-name"
                                                            name="name"
                                                            value={form.name}
                                                            onChange={handleChange}
                                                            className="montfort-form-input"
                                                            placeholder="Alex Rivera"
                                                            autoComplete="name"
                                                        />
                                                        {fieldErrors.name && (
                                                            <span className="montfort-field-error">{fieldErrors.name}</span>
                                                        )}
                                                    </div>
                                                    <div className={`montfort-form-field ${fieldErrors.email ? "has-error" : ""}`}>
                                                        <label className="montfort-form-label" htmlFor="cf-email">
                                                            Work Email <span className="montfort-req">*</span>
                                                        </label>
                                                        <input
                                                            id="cf-email"
                                                            name="email"
                                                            type="email"
                                                            value={form.email}
                                                            onChange={handleChange}
                                                            className="montfort-form-input"
                                                            placeholder="alex@company.com"
                                                            autoComplete="email"
                                                        />
                                                        {fieldErrors.email && (
                                                            <span className="montfort-field-error">{fieldErrors.email}</span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                                        {/* 02 / Practice Area */ }
                                                        < div className = "montfort-form-section" >
                                    <div className="montfort-section-index">02 / Practice Area</div>
                                    <div className="montfort-practice-grid">
                                        {SERVICES.map((s) => (
                                            <button
                                                key={s}
                                                type="button"
                                                onClick={() => setService((prev) => (prev === s ? "" : s))}
                                                className={`montfort-practice-tab ${service === s ? "active" : ""}`}
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                                            {/* 03 / Estimated Budget */ }
                                                            < div className = "montfort-form-section" >
                                    <div className="montfort-section-index">03 / Estimated Budget</div>
                                    <div className="montfort-segmented-bar" role="group" aria-label="Estimated Budget">
                                        {BUDGETS.map((b) => (
                                            <button
                                                key={b}
                                                type="button"
                                                onClick={() =>
                                                    setForm((p) => ({ ...p, budget: p.budget === b ? "" : b }))
                                                }
                                                className={`montfort-segment-btn ${form.budget === b ? "active" : ""}`}
                                            >
                                                {b}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                                        {/* 04 / Project Brief */}
                                                        <div className="montfort-form-section">
                                                            <div className="montfort-section-index">04 / Project Brief</div>
                                                            <div className={`montfort-form-field ${fieldErrors.message ? "has-error" : ""}`}>
                                                                <label className="montfort-form-label" htmlFor="cf-brief">
                                                                    Scope &amp; Timeline <span className="montfort-req">*</span>
                                                                </label>
                                                                <textarea
                                                                    id="cf-brief"
                                                                    name="message"
                                                                    value={form.message}
                                                                    onChange={handleChange}
                                                                    className="montfort-form-input montfort-form-textarea"
                                                                    placeholder="Outline your technical goals, system architecture, and target launch window..."
                                                                    rows={3}
                                                                />
                                                                {fieldErrors.message && (
                                                                    <span className="montfort-field-error">{fieldErrors.message}</span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {errorMessage && (
                                                                <div className="montfort-transmission-error">
                                                                    <strong>Transmission error:</strong> {errorMessage}{" "}
                                                                    <a
                                                                        href={`mailto:quinzex.intel@gmail.com?subject=${encodeURIComponent(
                                                                            `[Quinzex Inquiry] ${service || "General"} — ${form.name}`
                                                                        )}&body=${encodeURIComponent(
                                                                            `Name: ${form.name}\nEmail: ${form.email}\nService: ${service || "—"}\nBudget: ${form.budget || "—"}\n\n${form.message}`
                                                                        )}`}
                                                                    >
                                                                        Email directly
                                                                    </a>
                                                                </div>
                                )}

                                                                <div className="montfort-form-actions">
                                                                    <button
                                                                        type="submit"
                                                                        className={`montfort-form-submit ${status === "sending" ? "sending" : ""}`}
                                                                        disabled={status === "sending"}
                                                                    >
                                                                        {status === "sending" ? (
                                                                            <span className="montfort-submit-spinner" />
                                                                        ) : (
                                                                            <>
                                                <span>Send Inquiry</span>
                                                <span className="montfort-submit-orb" aria-hidden="true">
                                                    <ArrowRightIcon />
                                                </span>
                                            </>
                                        )}
                                                                </button>
                                                                <span className="montfort-form-assurance">
                                                                    Confidential &bull; Direct principal review
                                                                </span>
                                                            </div>
                            </motion.form>
                        )}
                                                </AnimatePresence>
                                            </div>
                                        </div>
                                    </section>
                                    );
};

                                    export default MontfortContact;
