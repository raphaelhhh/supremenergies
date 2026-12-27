/** Photo de fond du haut de la page pompe à chaleur, sous un voile aux couleurs de la marque. */
export default function HeatPumpBackdrop({ photo }: { photo: string }) {
  return <>
    <img src={photo} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover object-right" />
    <div className="absolute inset-0 -z-10 bg-supreme-primary/90 md:bg-supreme-primary/80" />
    <div className="container-custom mt-8">
      <p className="text-xs text-primary-foreground/80">Visuel illustratif — ne représente pas un chantier SupremEnergies.</p>
    </div>
  </>;
}
