import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { quoteContactSchema } from "@/lib/quote-validation";
import { useGoogleRating, formatRating } from "@/hooks/useGoogleRating";
import { supabase } from "@/integrations/supabase/client";
import {
  ArrowLeft,
  ArrowRight,
  Phone,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Star,
  Award,
  Clock,
} from "lucide-react";
import heroImage from "@/assets/energy-label.png";

import { trackLead, getLeadSourceFromQuery } from "@/lib/track-lead";
import { requestedQuoteWorks, journeyMetadata, simulationTransferSchema } from "@/lib/heat-pump-journey";
import FormPrivacy from "@/components/FormPrivacy";
import FormHoneypot from "@/components/FormHoneypot";
import { trackAnalyticsEvent } from "@/lib/google-analytics";

const STORAGE_KEY = "sce_devis_state";

type FormState = {
  work_types: string[];
  housing_type: string;
  surface: string;
  postal_code: string;
  first_name: string;
  email: string;
  phone: string;
  consent: boolean;
};

const initialState: FormState = {
  work_types: [],
  housing_type: "",
  surface: "",
  postal_code: "",
  first_name: "",
  email: "",
  phone: "",
  consent: false,
};

const WORK_OPTIONS = [
  "Pompe à chaleur",
  "Isolation thermique",
  "Panneaux solaires",
  "Rénovation globale",
  "Chauffe-eau thermodynamique",
  "Autre",
];

const HOUSING_OPTIONS = ["Maison individuelle", "Appartement", "Copropriété", "Local professionnel"];

const trackEvent = (event: string, data: Record<string, unknown> = {}) => {
  if (typeof window === "undefined") return;
  void trackAnalyticsEvent(event, { step: data.step, form: data.form });
};


const DevisGratuit = () => {
  const { rating, totalReviews } = useGoogleRating();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { search, state: navigationState } = useLocation();
  const simulation = useMemo(() => {
    if (new URLSearchParams(search).get("from") !== "simulateur_resultat") return null;
    const parsed = simulationTransferSchema.safeParse(navigationState?.simulation);
    return parsed.success ? parsed.data : null;
  }, [search, navigationState]);
  const [step, setStep] = useState(1);
  const [state, setState] = useState<FormState>(initialState);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [website, setWebsite] = useState("");

  // Restore from localStorage
  useEffect(() => {
    let restored = initialState;
    try {
      localStorage.removeItem(STORAGE_KEY); // Remove the old indefinite personal-data draft.
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<FormState>;
        restored = { ...initialState, ...parsed, consent: false };
      }
    } catch {
      // ignore
    }
    const requested = requestedQuoteWorks(search);
    if (simulation) restored = {
      ...initialState,
      first_name: simulation.first_name, email: simulation.email, phone: simulation.phone,
      postal_code: simulation.postal_code,
      housing_type: simulation.housing_type === "maison" ? "Maison individuelle" : "Appartement",
    };
    setState({ ...restored, ...(requested.length ? { work_types: requested } : {}) });
  }, [search, simulation]);

  useEffect(() => {
    try {
      // Retain only non-identifying project choices for this tab, never contact data.
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ work_types: state.work_types, housing_type: state.housing_type, surface: state.surface }));
    } catch {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    trackEvent("form_step_view", { step });
  }, [step]);

  const toggleWork = (w: string) => {
    setState((s) =>
      s.work_types.includes(w)
        ? { ...s, work_types: s.work_types.filter((x) => x !== w) }
        : { ...s, work_types: [...s.work_types, w] },
    );
  };

  const canNext = useMemo(() => {
    if (step === 1) return state.work_types.length > 0;
    if (step === 2) return state.housing_type !== "" && /^\d{5}$/.test(state.postal_code);
    return true;
  }, [step, state]);

  const next = () => {
    if (!canNext) return;
    setError(null);
    if (step === 3 && !validateContact()) return;
    trackEvent("form_step_complete", { step });
    setStep((s) => Math.min(4, s + 1));
  };
  const back = () => { setError(null); setFieldErrors({}); setStep((s) => Math.max(1, s - 1)); };

  const validateContact = () => {
    const parsed = quoteContactSchema.safeParse(state);
    const errors: Record<string, string> = {};
    if (!parsed.success) parsed.error.issues.forEach(issue => { errors[String(issue.path[0])] = issue.message; });
    setFieldErrors(errors);
    if (!parsed.success) {
      requestAnimationFrame(() => document.getElementById(({ first_name: "first", email: "em", phone: "ph" } as Record<string, string>)[Object.keys(errors)[0]])?.focus());
    }
    return parsed.success;
  };

  const submit = async () => {
    setError(null);
    const parsed = quoteContactSchema.safeParse({
      first_name: state.first_name,
      email: state.email,
      phone: state.phone,
      consent: state.consent,
    });
    if (!parsed.success) {
      setStep(3);
      validateContact();
      return;
    }

    setLoading(true);
    try {
      const { error: fnErr } = await supabase.functions.invoke("send-lead-magnet", {
        body: {
          email: parsed.data.email,
          first_name: parsed.data.first_name,
          postal_code: state.postal_code || null,
          source: "devis_multistep",
          phone: parsed.data.phone,
          page_path: "/devis-gratuit",
          consent: true,
          marketing_consent: state.consent,
          website,
          message: `Travaux: ${state.work_types.join(", ")} | Logement: ${state.housing_type} | Surface: ${state.surface || "n/a"}`,
          metadata: {
            ...(simulation ? {
              income_category: simulation.income_category, housing_age: simulation.housing_age,
              owner_status: simulation.owner_status, current_heating: simulation.current_heating,
              household_size: simulation.household_size, rfr: simulation.rfr, region: simulation.region,
              estimated_aid: simulation.estimated_aid, total_mpr: simulation.total_mpr, total_cee: simulation.total_cee,
            } : {}),
            ...journeyMetadata(search, "quote"),
            work_types: state.work_types,
            housing_type: state.housing_type,
            surface: state.surface,
            phone: parsed.data.phone,
          },
        },
      });
      if (fnErr) throw fnErr;

      // GA4 standard conversion event (à marquer comme conversion dans GA4)
      trackLead({
        source: getLeadSourceFromQuery("devis_multistep"),
        project_type: state.work_types[0] ?? null,
        value: 50,
        extra: {
          work_types: state.work_types,
          housing_type: state.housing_type,
          postal_code: state.postal_code,
        },
      });
      trackEvent("multistep_complete", {
        work_types: state.work_types,
        housing_type: state.housing_type,
      });
      trackEvent("form_submit", { form: "devis_multistep" });

      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      setDone(true);
    } catch (e) {
      setError("Une erreur est survenue. Réessayez ou appelez le 01 86 04 68 89.");
    } finally {
      setLoading(false);
    }
  };

  const progress = (step / 4) * 100;

  return (
    <div className="pt-24">
      <Helmet>
        <title>Devis gratuit rénovation énergétique | SupremEnergies</title>
        <meta
          name="description"
          content="Demandez un devis gratuit et personnalisé pour votre pompe à chaleur, isolation ou solaire. Étude des aides sous conditions, sans engagement."
        />
        <link rel="canonical" href="https://supremenergies.com/devis-gratuit" />
        <meta name="robots" content="index, follow" />
      </Helmet>

      <section className="bg-gradient-to-br from-supreme-light via-background to-supreme-light/40 py-8 md:py-12">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-10 items-start">
            {/* Form column */}
            <div className="bg-card rounded-2xl shadow-xl border border-border p-6 md:p-8">
              <div className="inline-flex items-center gap-2 bg-supreme-primary/10 text-supreme-primary px-3 py-1 rounded-full text-sm font-semibold mb-3">
                <Clock className="h-4 w-4" /> Devis gratuit · Sans engagement
              </div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">
                {state.work_types.includes("Pompe à chaleur") ? "Votre devis pompe à chaleur" : "Votre devis rénovation énergétique"}
              </h1>
              <p className="text-sm text-muted-foreground mb-5">
                Décrivez votre projet en 4 étapes. Nous vous recontactons pour étudier votre logement et préparer un devis adapté.
              </p>
              {simulation && !done && <p className="mb-5 border-l-2 border-supreme-primary pl-3 text-sm text-muted-foreground">Votre simulation est reprise : profil {simulation.income_category}, aides estimées {simulation.estimated_aid.toLocaleString("fr-FR")} €. Vous pouvez modifier votre logement et vos travaux ; les aides restent à confirmer.</p>}

              {/* Progress */}
              <div className="mb-6">
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>Étape {step} sur 4 · {["Vos travaux", "Votre logement", "Vos coordonnées", "Vérification"][step - 1]}</span>
                  <span>{Math.round(progress)} %</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-supreme-primary transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {done ? (
                <div className="text-center py-6">
                  <CheckCircle2 className="h-14 w-14 text-supreme-primary mx-auto mb-3" />
                  <h2 className="text-xl font-bold mb-2">Merci {state.first_name} !</h2>
                  <p className="text-muted-foreground mb-4">
                    Votre demande a bien été reçue. Notre équipe vous recontactera au {state.phone} pour étudier votre projet.
                  </p>
                  <Button asChild variant="outline" className="mr-2">
                    <a href="tel:0186046889">
                      <Phone className="h-4 w-4 mr-2" /> 01 86 04 68 89
                    </a>
                  </Button>
                  <Button asChild className="bg-supreme-accent text-supreme-dark hover:bg-supreme-accent/90">
                    <Link to="/simulateur-aides">Estimer mes aides</Link>
                  </Button>
                </div>
              ) : (
                <>
                  <FormHoneypot value={website} onChange={setWebsite} />
                  {/* Step 1 — Travaux */}
                  {step === 1 && (
                    <div>
                      <h2 className="font-semibold mb-3">Quels travaux envisagez-vous ?</h2>
                      <div className="grid grid-cols-2 gap-2">
                        {WORK_OPTIONS.map((w) => {
                          const active = state.work_types.includes(w);
                          return (
                            <button
                              key={w}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleWork(w)}
                              className={`min-w-0 min-h-12 text-left text-sm border rounded-lg px-3 py-3 transition hyphens-auto [overflow-wrap:anywhere] ${
                                active
                                  ? "border-supreme-primary bg-supreme-primary/10 text-supreme-primary font-semibold"
                                  : "border-input hover:border-supreme-primary/50"
                              }`}
                            >
                              {active && <CheckCircle2 className="inline h-4 w-4 mr-1" />} {w}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Step 2 — Logement */}
                  {step === 2 && (
                    <div className="space-y-4">
                      <div>
                        <Label className="font-semibold">Type de logement</Label>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          {HOUSING_OPTIONS.map((h) => (
                            <button
                              key={h}
                              type="button"
                              aria-pressed={state.housing_type === h}
                              onClick={() => setState((s) => ({ ...s, housing_type: h }))}
                              className={`min-w-0 min-h-12 text-left text-sm border rounded-lg px-3 py-2.5 transition hyphens-auto [overflow-wrap:anywhere] ${
                                state.housing_type === h
                                  ? "border-supreme-primary bg-supreme-primary/10 text-supreme-primary font-semibold"
                                  : "border-input hover:border-supreme-primary/50"
                              }`}
                            >
                              {h}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <Label htmlFor="surface">Surface (m²) — facultatif</Label>
                          <Input
                            id="surface"
                            type="text"
                            inputMode="numeric"
                            placeholder="ex. 90"
                            value={state.surface}
                            onChange={(e) =>
                              setState((s) => ({ ...s, surface: e.target.value.replace(/\D/g, "").slice(0, 4) }))
                            }
                          />
                        </div>
                        <div>
                          <Label htmlFor="postal">Code postal *</Label>
                          <Input
                            id="postal"
                            type="text"
                            inputMode="numeric"
                            placeholder="75001"
                            value={state.postal_code}
                            onChange={(e) =>
                              setState((s) => ({
                                ...s,
                                postal_code: e.target.value.replace(/\D/g, "").slice(0, 5),
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 3 — Contact */}
                  {step === 3 && (
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="first">Prénom *</Label>
                        <Input
                          id="first"
                          autoComplete="given-name"
                          aria-invalid={!!fieldErrors.first_name}
                          aria-describedby={fieldErrors.first_name ? "first-error" : undefined}
                          value={state.first_name}
                          onChange={(e) => setState((s) => ({ ...s, first_name: e.target.value }))}
                          maxLength={80}
                        />
                        {fieldErrors.first_name && <p id="first-error" role="alert" className="mt-1 text-sm text-destructive">{fieldErrors.first_name}</p>}
                      </div>
                      <div>
                        <Label htmlFor="em">Email *</Label>
                        <Input
                          id="em"
                          autoComplete="email"
                          aria-invalid={!!fieldErrors.email}
                          aria-describedby={fieldErrors.email ? "em-error" : undefined}
                          type="email"
                          value={state.email}
                          onChange={(e) => setState((s) => ({ ...s, email: e.target.value }))}
                          maxLength={255}
                        />
                        {fieldErrors.email && <p id="em-error" role="alert" className="mt-1 text-sm text-destructive">{fieldErrors.email}</p>}
                      </div>
                      <div>
                        <Label htmlFor="ph">Téléphone *</Label>
                        <Input
                          id="ph"
                          autoComplete="tel"
                          aria-invalid={!!fieldErrors.phone}
                          aria-describedby={fieldErrors.phone ? "ph-error" : undefined}
                          type="tel"
                          placeholder="06 12 34 56 78"
                          value={state.phone}
                          onChange={(e) => setState((s) => ({ ...s, phone: e.target.value }))}
                          maxLength={32}
                        />
                        {fieldErrors.phone && <p id="ph-error" role="alert" className="mt-1 text-sm text-destructive">{fieldErrors.phone}</p>}
                      </div>
                      <FormPrivacy marketing={state.consent} onMarketingChange={v => setState(s => ({ ...s, consent: v }))} />
                    </div>
                  )}

                  {/* Step 4 — Récap */}
                  {step === 4 && (
                    <div className="space-y-3">
                      <h2 className="font-semibold">Récapitulatif</h2>
                      <ul className="text-sm text-foreground space-y-1.5 bg-supreme-light/40 p-4 rounded-lg">
                        <li><strong>Travaux :</strong> {state.work_types.join(", ") || "—"}</li>
                        <li><strong>Logement :</strong> {state.housing_type || "—"} {state.surface ? `(${state.surface} m²)` : ""}</li>
                        <li><strong>Code postal :</strong> {state.postal_code || "—"}</li>
                        <li><strong>Contact :</strong> {state.first_name} · {state.email} · {state.phone}</li>
                      </ul>
                      <p className="text-xs text-muted-foreground">
                        Après l’envoi, notre équipe étudie votre demande et vous recontacte pour préciser les travaux. Les aides éventuelles restent à vérifier.
                      </p>
                    </div>
                  )}

                  {error && (
                    <p className="text-sm text-destructive mt-3" role="alert">
                      {error}
                    </p>
                  )}

                  <div className="flex justify-between gap-2 mt-6">
                    {step > 1 ? (
                      <Button type="button" variant="outline" onClick={back} disabled={loading}>
                        <ArrowLeft className="h-4 w-4 mr-1" /> Retour
                      </Button>
                    ) : (
                      <span />
                    )}
                    {step < 4 ? (
                      <Button
                        type="button"
                        onClick={next}
                        disabled={!canNext}
                        className="bg-supreme-accent text-supreme-dark hover:bg-supreme-accent/90"
                      >
                        Continuer <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        onClick={submit}
                        disabled={loading}
                        className="bg-supreme-accent text-supreme-dark hover:bg-supreme-accent/90"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin mr-2" /> Envoi...
                          </>
                        ) : (
                          <>Envoyer ma demande</>
                        )}
                      </Button>
                    )}
                  </div>
                </>
              )}

              <p className="text-xs text-muted-foreground mt-6 text-center">
                Vous préférez nous parler ? Appelez le{" "}
                <a href="tel:+33186046889" className="text-supreme-primary underline">
                  01 86 04 68 89
                </a>{" "}
                pendant nos horaires d’ouverture.
              </p>
            </div>

            {/* Pitch column */}
            <div className="hidden lg:block">
              <img
                src={heroImage}
                alt="Aides MaPrimeRénov' 2026 rénovation énergétique"
                className="rounded-2xl shadow-2xl w-full mb-6"
              />
              <ul className="space-y-3 mb-6">
                {[
                  "Devis gratuit et sans engagement",
                  "Estimation des aides (MaPrimeRénov', CEE, éco-PTZ)",
                  "Conseiller dédié à votre projet",
                  "Installation PAC par nos équipes partout en France",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-supreme-primary flex-shrink-0 mt-0.5" />
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="h-4 w-4 text-supreme-accent fill-current" />
                  ))}
                  <Link to="/temoignages" className="ml-1 font-semibold underline">{formatRating(rating)} · {totalReviews} avis Google</Link>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-supreme-primary" /> Sans engagement
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-supreme-primary" /> Nos équipes partout en France
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DevisGratuit;
