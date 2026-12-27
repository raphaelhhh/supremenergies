"""Génère public/guide-aides-renovation-2027.pdf (guide envoyé aux visiteurs).

Le même fichier est aussi copié sous l'ancien nom guide-aides-renovation-2026.pdf :
les e-mails déjà envoyés et la fonction send-lead-magnet pointent encore dessus.

Relancer après chaque changement de règles :
    python3 -m venv .venv-guide && .venv-guide/bin/pip install "reportlab==4.2.5"
    .venv-guide/bin/python scripts/generate-guide-pdf.py

Règles vérifiées le 27 décembre 2026 sur les pages officielles : ministère de la
Transition écologique (flash info CEE du 10 décembre 2026, page Coup de pouce chauffage),
service-public.gouv.fr (F35083, F19905, A19002, A19057), france-renov.gouv.fr (barème,
rénovation d'ampleur, offre intégrée PAC). Aucun montant de prime CEE en euros : il
dépend du fournisseur d'énergie.
"""
import shutil
from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, Frame, PageTemplate, Paragraph, Spacer,
                                Table, TableStyle, PageBreak, KeepTogether)

# Police : DejaVu si elle est installée (Linux), sinon Bitstream Vera livrée avec reportlab
# (même dessin, licence libre), pour que le script tourne aussi sur un Mac.
import os
import reportlab
_DEJAVU = "/usr/share/fonts/truetype/dejavu"
_VERA = os.path.join(os.path.dirname(reportlab.__file__), "fonts")
if os.path.exists(os.path.join(_DEJAVU, "DejaVuSans.ttf")):
    _REGULAR, _BOLD = os.path.join(_DEJAVU, "DejaVuSans.ttf"), os.path.join(_DEJAVU, "DejaVuSans-Bold.ttf")
else:
    _REGULAR, _BOLD = os.path.join(_VERA, "Vera.ttf"), os.path.join(_VERA, "VeraBd.ttf")
pdfmetrics.registerFont(TTFont("Sans", _REGULAR))
pdfmetrics.registerFont(TTFont("Sans-Bold", _BOLD))
from reportlab.pdfbase.pdfmetrics import registerFontFamily
registerFontFamily("Sans", normal="Sans", bold="Sans-Bold", italic="Sans", boldItalic="Sans-Bold")

NAVY = colors.HexColor("#0B2545")
NAVY2 = colors.HexColor("#13315C")
ORANGE = colors.HexColor("#F59E0B")
LIGHT = colors.HexColor("#F6F8FA")
GREY = colors.HexColor("#5B6573")
LINE = colors.HexColor("#DDE3EA")
PROFILE = {"Bleu": "#2563EB", "Jaune": "#EAB308", "Violet": "#7C3AED", "Rose": "#EC4899"}

PUBLIC = Path(__file__).resolve().parent.parent / "public"
OUT = PUBLIC / "guide-aides-renovation-2027.pdf"
OLD_NAME = PUBLIC / "guide-aides-renovation-2026.pdf"
W, H = A4
M = 18 * mm

def s(**k):
    base = dict(fontName="Sans", fontSize=10, leading=14.5, textColor=colors.HexColor("#1F2937"))
    base.update(k)
    return ParagraphStyle("x", **base)
body = s()
small = s(fontSize=8.5, leading=12, textColor=GREY)
h1 = s(fontName="Sans-Bold", fontSize=19, leading=24, textColor=NAVY, spaceAfter=4)
h2 = s(fontName="Sans-Bold", fontSize=12.5, leading=17, textColor=NAVY, spaceBefore=10, spaceAfter=4)
kicker = s(fontName="Sans-Bold", fontSize=8.5, textColor=ORANGE, spaceAfter=2)
bullet = s(leftIndent=12, bulletIndent=2, spaceAfter=2)
cell = s(fontSize=9, leading=12)
cellb = s(fontName="Sans-Bold", fontSize=9, leading=12, textColor=colors.white)


def P(t, st=body):
    return Paragraph(t, st)


def bullets(items):
    return [Paragraph(i, bullet, bulletText="•") for i in items]


def table(rows, widths, header=True, zebra=True):
    data = [[P(c, cellb if (header and r == 0) else cell) if isinstance(c, str) else c for c in row]
            for r, row in enumerate(rows)]
    t = Table(data, colWidths=widths, hAlign="LEFT")
    st = [("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("GRID", (0, 0), (-1, -1), 0.5, LINE),
          ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]
    if header:
        st.append(("BACKGROUND", (0, 0), (-1, 0), NAVY))
    if zebra:
        for r in range(1 if header else 0, len(rows)):
            if r % 2 == 0:
                st.append(("BACKGROUND", (0, r), (-1, r), LIGHT))
    t.setStyle(TableStyle(st))
    return t


def callout(text, color=ORANGE):
    t = Table([[P(text, s(fontSize=9.5, leading=13.5))]], colWidths=[W - 2 * M])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#FFF7E6")),
                           ("LINEBEFORE", (0, 0), (0, -1), 3, color),
                           ("LEFTPADDING", (0, 0), (-1, -1), 10), ("TOPPADDING", (0, 0), (-1, -1), 8),
                           ("BOTTOMPADDING", (0, 0), (-1, -1), 8)]))
    return t


def cover(c, doc):
    c.saveState()
    c.setFillColor(NAVY); c.rect(0, 0, W, H, stroke=0, fill=1)
    c.setFillColor(NAVY2); c.circle(W - 30 * mm, H - 40 * mm, 70 * mm, stroke=0, fill=1)
    c.setFillColor(ORANGE); c.rect(M, H - 62 * mm, 28 * mm, 2.2 * mm, stroke=0, fill=1)
    c.setFillColor(colors.white)
    c.setFont("Sans-Bold", 13); c.drawString(M, H - 30 * mm, "SupremEnergies")
    c.setFont("Sans-Bold", 34); c.drawString(M, H - 85 * mm, "Guide des aides")
    c.drawString(M, H - 100 * mm, "rénovation 2027")
    c.setFont("Sans", 13); c.setFillColor(colors.HexColor("#C9D6E8"))
    for i, line in enumerate(["Primes CEE, MaPrimeRénov' rénovation d'ampleur, éco-PTZ,",
                              "TVA à 5,5 % : ce qui est aidé depuis le 11 décembre 2026,",
                              "pour qui, et dans quel ordre faire les démarches."]):
        c.drawString(M, H - 118 * mm - i * 7 * mm, line)
    c.setFillColor(ORANGE); c.roundRect(M, 62 * mm, 100 * mm, 12 * mm, 3 * mm, stroke=0, fill=1)
    c.setFillColor(NAVY); c.setFont("Sans-Bold", 11); c.drawString(M + 6 * mm, 66.2 * mm, "Règles vérifiées le 27 décembre 2026")
    c.setFillColor(colors.white); c.setFont("Sans", 10)
    c.drawString(M, 40 * mm, "01 86 04 68 89  ·  supremenergies.com")
    c.setFillColor(colors.HexColor("#9FB2CC")); c.setFont("Sans", 8)
    c.drawString(M, 22 * mm, "Document gratuit et indicatif. Les montants dépendent de vos revenus et de votre logement.")
    c.restoreState()


def page(c, doc):
    c.saveState()
    c.setFillColor(NAVY); c.rect(0, H - 11 * mm, W, 11 * mm, stroke=0, fill=1)
    c.setFillColor(colors.white); c.setFont("Sans-Bold", 9); c.drawString(M, H - 7 * mm, "SupremEnergies")
    c.setFont("Sans", 8.5); c.drawRightString(W - M, H - 7 * mm, "Guide des aides rénovation 2027")
    c.setStrokeColor(LINE); c.line(M, 15 * mm, W - M, 15 * mm)
    c.setFillColor(GREY); c.setFont("Sans", 7.5)
    c.drawString(M, 10 * mm, "France Rénov' : le service public pour vous informer gratuitement — france-renov.gouv.fr · 0 808 800 700")
    c.drawRightString(W - M, 10 * mm, str(doc.page))
    c.restoreState()


doc = BaseDocTemplate(str(OUT), pagesize=A4, title="Guide des aides rénovation 2027", author="SupremEnergies",
                      subject="Primes CEE, MaPrimeRénov' rénovation d'ampleur, éco-PTZ, TVA 5,5 %")
frame = Frame(M, 20 * mm, W - 2 * M, H - 38 * mm, id="f")
doc.addPageTemplates([PageTemplate("cover", frames=[frame], onPage=cover),
                      PageTemplate("page", frames=[frame], onPage=page)])

from reportlab.platypus import NextPageTemplate
st = [NextPageTemplate("page"), PageBreak()]

# Page 2 — l'essentiel
st += [P("L'ESSENTIEL EN 1 PAGE", kicker), P("Ce qui a changé fin 2026", h1),
       P("Deux réformes se sont succédé : le 1er septembre 2026, MaPrimeRénov' a été recentrée ; le 11 décembre 2026, "
         "son parcours « par geste » a fermé. Beaucoup de guides en ligne sont donc dépassés : voici les règles "
         "en vigueur à l'entrée dans 2027.")]
st += bullets([
    "<b>MaPrimeRénov' « par geste » est fermée</b> : depuis le 11 décembre 2026, il n'est plus possible de déposer "
    "un dossier pour un équipement installé seul (ministère de la Transition écologique, 10 décembre 2026).",
    "<b>Pompe à chaleur air/eau ou géothermique</b> : l'aide passe désormais par les seules primes CEE, renforcées "
    "par le « Coup de pouce chauffage » quand la pompe à chaleur remplace une chaudière au charbon, au fioul ou au gaz.",
    "<b>Modèle agréé obligatoire</b> : depuis le 1er septembre 2026, la prime Coup de pouce n'est accordée que pour "
    "une pompe à chaleur figurant sur la liste des modèles agréés par l'État (à consulter sur bonus-pac.ademe.fr).",
    "<b>MaPrimeRénov' rénovation d'ampleur</b> continue, pour les logements classés E, F ou G ; en maison, plus aucune "
    "chaudière au gaz ou au fioul ne doit rester après les travaux.",
    "<b>Pompe à chaleur air/air</b> : pas d'aide MaPrimeRénov'. Elle reste éligible à certaines primes CEE et, pour "
    "les modèles les plus performants, à la TVA à 5,5 %.",
    "<b>Isolation, fenêtres, ventilation, chauffe-eau</b> : aidés par les primes CEE ou dans une rénovation d'ampleur.",
])
st += [Spacer(1, 8), callout("<b>À surveiller :</b> au 27 décembre 2026, les plafonds de ressources pour 2027 n'étaient pas "
                             "encore publiés. Le tableau ci-dessous reprend ceux en vigueur depuis le 1er janvier 2026. "
                             "Vérifiez votre situation sur france-renov.gouv.fr avant de vous engager.")]

# Profils
st += [P("1. Quel est votre profil ?", h2),
       P("Votre couleur dépend du revenu fiscal de référence (RFR) de votre foyer, indiqué sur votre avis d'imposition, "
         "et du nombre de personnes qui y vivent. Elle joue sur le montant de vos primes CEE et sur le taux de "
         "MaPrimeRénov' rénovation d'ampleur. Plafonds en vigueur depuis le 1er janvier 2026 :", body), Spacer(1, 4)]
rfr = [["Foyer", "Bleu<br/>(très modestes)", "Jaune<br/>(modestes)", "Violet<br/>(intermédiaires)", "Rose"],
       ["1", "≤ 17 363 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 24 031 €</font>", "≤ 22 259 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 29 253 €</font>", "≤ 31 185 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 40 851 €</font>", "au-delà"],
       ["2", "≤ 25 393 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 35 270 €</font>", "≤ 32 553 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 42 933 €</font>", "≤ 45 842 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 60 051 €</font>", "au-delà"],
       ["3", "≤ 30 540 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 42 357 €</font>", "≤ 39 148 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 51 564 €</font>", "≤ 55 196 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 71 846 €</font>", "au-delà"],
       ["4", "≤ 35 676 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 49 455 €</font>", "≤ 45 735 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 60 208 €</font>", "≤ 64 550 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 84 562 €</font>", "au-delà"],
       ["5", "≤ 40 835 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 56 580 €</font>", "≤ 52 348 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 68 877 €</font>", "≤ 73 907 €<br/><font size=7.5 color='#5B6573'>IDF ≤ 96 817 €</font>", "au-delà"]]
t = table(rfr, [22 * mm, 38 * mm, 38 * mm, 40 * mm, W - 2 * M - 138 * mm])
t.setStyle(TableStyle([("BACKGROUND", (i + 1, 0), (i + 1, 0), colors.HexColor(v)) for i, v in enumerate(PROFILE.values())]))
st += [t, P("Par personne en plus : Bleu +5 151 € (IDF +7 116 €), Jaune +6 598 € (IDF +8 663 €), Violet +9 357 € (IDF +12 257 €). "
            "Source : barème France Rénov', consulté le 27 décembre 2026.", small)]

# PAC
st += [PageBreak(), P("LE PROJET LE PLUS DEMANDÉ", kicker), P("2. Pompe à chaleur : quelles aides ?", h1),
       P("Depuis le 11 décembre 2026, une pompe à chaleur installée seule n'est plus financée par MaPrimeRénov'. "
         "Voici ce qui la remplace, et ce qui s'y ajoute."), Spacer(1, 6)]
st += [table([["Aide", "Pour qui", "À savoir"],
              ["Prime CEE<br/>« Coup de pouce chauffage »",
               "Tous les ménages qui remplacent une chaudière au charbon, au fioul ou au gaz par une pompe à chaleur air/eau ou géothermique.",
               "Montant fixé par le fournisseur d'énergie ou son partenaire, selon vos revenus, votre logement et la performance de l'appareil. Modèle agréé obligatoire."],
              ["Offre intégrée PAC",
               "Propriétaires d'une maison, aux revenus modestes ou très modestes, qui remplacent un chauffage au gaz ou au fioul.",
               "Reste à charge mensualisé sur 3 à 5 ans. Liste des acteurs sur electrifions-la-france.gouv.fr."],
              ["Pompe à chaleur air/air",
               "Tous les ménages.",
               "Pas de MaPrimeRénov'. Primes CEE sous conditions. TVA à 5,5 % si l'appareil est au moins A++ (mono-split) ou A+ (multi-split), jusqu'à 12 kW."],
              ["Éco-prêt à taux zéro",
               "Sans condition de revenus.",
               "Jusqu'à 15 000 € pour une action seule, pour financer le reste à charge sans intérêts."],
              ["TVA à 5,5 %",
               "Logement achevé depuis plus de 2 ans.",
               "Taux réduit, appliqué directement sur la facture."]],
             [42 * mm, 62 * mm, W - 2 * M - 104 * mm])]
st += [P("Comment est calculée la prime CEE ?", h2),
       P("La prime n'est pas un forfait versé par l'État : chaque fournisseur d'énergie fixe son montant. Le calcul part "
         "de la surface chauffée, de la zone climatique, de la performance de la pompe à chaleur et de vos revenus. "
         "Deux offres peuvent donc différer : comparez-les avant de signer."), Spacer(1, 6),
       callout("<b>Attention au cumul :</b> une pompe à chaleur qui a fait l'objet d'une demande d'aide auprès de l'Anah "
               "ne peut pas recevoir la nouvelle prime CEE, sauf si l'Anah a refusé le dossier ou si vous avez retiré "
               "votre demande.")]

st += [P("3. La rénovation d'ampleur (MaPrimeRénov')", h2),
       P("Pour plusieurs travaux à la fois, avec un gain d'au moins deux classes énergétiques. Conditions en vigueur "
         "depuis le 1er septembre 2026 :")]
st += bullets(["logement classé <b>E, F ou G</b> avant travaux ;",
               "au moins deux gestes d'isolation ;",
               "rendez-vous avec un conseiller France Rénov' et accompagnement par <b>Mon Accompagnateur Rénov'</b> obligatoires ;",
               "en maison, <b>chauffage et eau chaude décarbonés</b> après travaux : aucune chaudière au gaz conservée ou installée, fioul exclu ;",
               "prise en charge de 80 % (Bleu), 60 % (Jaune), 45 % (Violet) ou 10 % (Rose) d'une dépense plafonnée à "
               "30 000 € HT pour deux classes gagnées, 40 000 € HT pour trois classes ou plus."])

# Autres aides + démarches
st += [PageBreak(), P("LES AUTRES COUPS DE POUCE", kicker), P("4. Aides cumulables", h1)]
st += [table([["Aide", "Pour qui / pour quoi", "Montant"],
              ["Éco-PTZ", "Prêt sans intérêts, sans condition de revenus, pour financer le reste à charge.",
               "7 000 € (fenêtres seules), 15 000 € (autre action seule), 25 000 € (2 travaux), 30 000 € (3 ou plus), jusqu'à 50 000 € (rénovation globale)"],
              ["TVA à 5,5 %", "Travaux d'amélioration énergétique dans un logement achevé depuis plus de 2 ans. Les chaudières au gaz ou au fioul en sont exclues.",
               "Taux réduit, appliqué sur la facture"],
              ["Aides locales", "Région, département, commune : selon votre adresse.", "Se renseigner auprès de France Rénov'"]],
             [32 * mm, 85 * mm, W - 2 * M - 117 * mm])]
st += [P("5. Dans quel ordre faire les démarches ?", h2)]
steps = [("1", "Faites établir un devis par une entreprise qualifiée pour les travaux concernés. Pour une pompe à chaleur, "
               "vérifiez que le modèle figure sur la liste agréée."),
         ("2", "Faites votre demande de prime CEE <b>avant de signer le devis</b> : sinon elle est perdue."),
         ("3", "Pour une rénovation d'ampleur : prenez rendez-vous avec France Rénov', choisissez votre Accompagnateur Rénov' "
               "et <b>attendez l'accord</b> de l'Anah avant le début des travaux."),
         ("4", "Signez le devis, faites réaliser les travaux, puis transmettez la facture pour le versement des aides.")]
for n, txt in steps:
    tt = Table([[P(f"<b>{n}</b>", s(fontName="Sans-Bold", fontSize=13, textColor=colors.white, alignment=1)), P(txt)]],
               colWidths=[10 * mm, W - 2 * M - 10 * mm])
    tt.setStyle(TableStyle([("BACKGROUND", (0, 0), (0, 0), ORANGE), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                            ("LEFTPADDING", (1, 0), (1, 0), 8), ("BOTTOMPADDING", (0, 0), (-1, -1), 6), ("TOPPADDING", (0, 0), (-1, -1), 6)]))
    st += [tt, Spacer(1, 4)]
st += [P("6. Les pièges à éviter", h2)]
st += bullets(["Signer un devis avant d'avoir fait la demande de prime CEE.",
               "Choisir une pompe à chaleur qui ne figure pas sur la liste des modèles agréés.",
               "Compter sur un forfait MaPrimeRénov' pour une pompe à chaleur seule : il n'existe plus depuis le 11 décembre 2026.",
               "Répondre à un démarchage téléphonique « gratuit » : l'administration ne démarche jamais.",
               "Se fier à un guide daté d'avant décembre 2026 : les règles ont changé."])
st += [Spacer(1, 10), KeepTogether([callout(
    "<b>Besoin d'un chiffrage précis ?</b> SupremEnergies installe des pompes à chaleur partout en France avec ses propres "
    "équipes et calcule vos aides avec vous. Étude et devis gratuits : <b>01 86 04 68 89</b> ou "
    "<b>supremenergies.com/devis-gratuit</b>.", NAVY)])]
st += [Spacer(1, 8), P("Sources consultées le 27 décembre 2026 : ministère de la Transition écologique (flash info CEE du "
                       "10 décembre 2026, page « Coup de pouce chauffage »), service-public.gouv.fr (MaPrimeRénov', éco-PTZ, TVA), "
                       "France Rénov' (barème de ressources, rénovation d'ampleur, offre intégrée PAC). Informations indicatives, "
                       "sous réserve d'évolution réglementaire et d'éligibilité ; seul l'accord des organismes financeurs fait foi.", small)]

doc.build(st)
shutil.copyfile(OUT, OLD_NAME)
print("PDF généré :", OUT, "(copie :", OLD_NAME.name + ")")
